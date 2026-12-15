from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_roles
from app.database import get_db
from app.models.mark import Mark
from app.models.student import Student
from app.models.subject import Subject
from app.models.user import User
from app.routes.helpers import (
    ensure_faculty_subject_access,
    get_current_faculty,
    get_current_student,
    serialize_mark,
)
from app.schemas.mark import (
    MarkBulkCreate,
    MarkCreate,
    MarkResponse,
    MarkUpdate,
    StudentMarksOverview,
)
from app.services.academic_service import (
    get_student_marks_stats,
    recalculate_student_cgpa,
)
from app.services.risk_service import sync_student_risk

router = APIRouter(prefix="/api/marks", tags=["Marks"])


@router.get("/me", response_model=StudentMarksOverview)
def get_my_marks(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("student")),
):
    """Return the authenticated student's marks, CGPA, and backlog summary."""
    student = get_current_student(db, current_user)
    records = (
        db.query(Mark)
        .filter(Mark.student_id == student.id)
        .order_by(Mark.created_at.desc(), Mark.id.asc())
        .all()
    )
    avg_pct, backlogs, _ = get_student_marks_stats(db, student.id)
    subject_ids = {m.subject_id for m in records}
    return StudentMarksOverview(
        cgpa=round(student.cgpa, 2),
        average_percentage=avg_pct,
        subjects_count=len(subject_ids),
        active_backlogs=backlogs,
        records=[serialize_mark(m) for m in records],
    )


@router.get("", response_model=list[MarkResponse])
def list_marks(
    subject_id: int | None = Query(default=None),
    exam_type: str | None = Query(default=None),
    student_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List marks scoped by user role."""
    query = db.query(Mark)

    if current_user.role == "student":
        own = get_current_student(db, current_user)
        if student_id is not None and student_id != own.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Students can only view their own marks.",
            )
        query = query.filter(Mark.student_id == own.id)
    elif current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        if subject_id is not None:
            ensure_faculty_subject_access(db, faculty, subject_id)
        else:
            assigned_ids = [
                s.id
                for s in db.query(Subject).filter(Subject.faculty_id == faculty.id).all()
            ]
            if not assigned_ids:
                return []
            query = query.filter(Mark.subject_id.in_(assigned_ids))

    if subject_id is not None:
        query = query.filter(Mark.subject_id == subject_id)
    if exam_type:
        query = query.filter(Mark.exam_type == exam_type.strip())
    if student_id is not None and current_user.role != "student":
        query = query.filter(Mark.student_id == student_id)

    marks = query.order_by(Mark.id.asc()).all()
    return [serialize_mark(m) for m in marks]


@router.post("", response_model=MarkResponse, status_code=status.HTTP_201_CREATED)
def create_mark(
    payload: MarkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """Create a mark entry for a student, subject, and exam type."""
    subject = db.query(Subject).filter(Subject.id == payload.subject_id).first()
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    if current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        ensure_faculty_subject_access(db, faculty, payload.subject_id)

    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    exam_name = payload.exam_type.strip()
    existing = (
        db.query(Mark)
        .filter(
            Mark.student_id == payload.student_id,
            Mark.subject_id == payload.subject_id,
            Mark.exam_type == exam_name,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Marks already recorded for this student, subject, and exam type.",
        )

    mark = Mark(
        student_id=payload.student_id,
        subject_id=payload.subject_id,
        exam_type=exam_name,
        total_marks=payload.total_marks,
        obtained_marks=payload.obtained_marks,
    )
    db.add(mark)
    db.flush()
    recalculate_student_cgpa(db, payload.student_id)
    sync_student_risk(db, payload.student_id)
    db.commit()
    db.refresh(mark)
    return serialize_mark(mark)


@router.post("/bulk", response_model=list[MarkResponse])
def bulk_upsert_marks(
    payload: MarkBulkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """Save or update marks for a batch of students for a subject and exam type."""
    subject = db.query(Subject).filter(Subject.id == payload.subject_id).first()
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    if current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        ensure_faculty_subject_access(db, faculty, payload.subject_id)

    exam_name = payload.exam_type.strip()
    seen_students: set[int] = set()
    saved_marks: list[Mark] = []

    for entry in payload.entries:
        if entry.student_id in seen_students:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Duplicate student_id {entry.student_id} in marks payload.",
            )
        seen_students.add(entry.student_id)

        student = db.query(Student).filter(Student.id == entry.student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student {entry.student_id} not found.",
            )

        existing = (
            db.query(Mark)
            .filter(
                Mark.student_id == entry.student_id,
                Mark.subject_id == payload.subject_id,
                Mark.exam_type == exam_name,
            )
            .first()
        )
        if existing:
            existing.total_marks = payload.total_marks
            existing.obtained_marks = entry.obtained_marks
            saved_marks.append(existing)
        else:
            mark = Mark(
                student_id=entry.student_id,
                subject_id=payload.subject_id,
                exam_type=exam_name,
                total_marks=payload.total_marks,
                obtained_marks=entry.obtained_marks,
            )
            db.add(mark)
            saved_marks.append(mark)

    db.flush()
    for stu_id in seen_students:
        recalculate_student_cgpa(db, stu_id)
        sync_student_risk(db, stu_id)

    db.commit()
    for m in saved_marks:
        db.refresh(m)

    return [serialize_mark(m) for m in saved_marks]


@router.put("/{mark_id}", response_model=MarkResponse)
def update_mark(
    mark_id: int,
    payload: MarkUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """Update an existing mark entry and recalculate CGPA and risk."""
    mark = db.query(Mark).filter(Mark.id == mark_id).first()
    if not mark:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mark record not found.",
        )

    if current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        ensure_faculty_subject_access(db, faculty, mark.subject_id)

    new_total = payload.total_marks if payload.total_marks is not None else mark.total_marks
    new_obtained = (
        payload.obtained_marks
        if payload.obtained_marks is not None
        else mark.obtained_marks
    )
    if new_obtained > new_total:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="obtained_marks cannot exceed total_marks.",
        )

    mark.total_marks = new_total
    mark.obtained_marks = new_obtained
    if payload.exam_type is not None:
        mark.exam_type = payload.exam_type.strip()

    db.flush()
    recalculate_student_cgpa(db, mark.student_id)
    sync_student_risk(db, mark.student_id)
    db.commit()
    db.refresh(mark)
    return serialize_mark(mark)
