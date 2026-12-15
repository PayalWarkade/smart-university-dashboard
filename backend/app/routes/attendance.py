from datetime import date as dt_date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_roles
from app.database import get_db
from app.models.attendance import Attendance
from app.models.student import Student
from app.models.subject import Subject
from app.models.user import User
from app.routes.helpers import (
    ensure_faculty_subject_access,
    get_current_faculty,
    get_current_student,
)
from app.schemas.attendance import (
    AttendanceBulkCreate,
    AttendanceCreate,
    AttendanceResponse,
    AttendanceUpdate,
    StudentAttendanceOverview,
    SubjectAttendanceSummary,
)
from app.services.academic_service import get_student_attendance_stats
from app.services.risk_service import sync_student_risk

router = APIRouter(prefix="/api/attendance", tags=["Attendance"])


def _serialize_attendance(record: Attendance) -> AttendanceResponse:
    return AttendanceResponse(
        id=record.id,
        student_id=record.student_id,
        student_name=record.student.display_name,
        enrollment_number=record.student.enrollment_number,
        subject_id=record.subject_id,
        subject_name=record.subject.subject_name,
        faculty_id=record.faculty_id,
        date=record.date,
        status=record.status,
    )


@router.get("/me", response_model=StudentAttendanceOverview)
def get_my_attendance(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("student")),
):
    """Return the authenticated student's overall and subject-wise attendance."""
    student = get_current_student(db, current_user)
    total, attended, absent, overall_pct = get_student_attendance_stats(db, student.id)

    subjects = (
        db.query(Subject)
        .filter(
            Subject.department_id == student.department_id,
            Subject.semester == student.semester,
        )
        .order_by(Subject.subject_code.asc())
        .all()
    )

    records = (
        db.query(Attendance)
        .filter(Attendance.student_id == student.id)
        .all()
    )

    by_subject: dict[int, list[Attendance]] = {}
    for rec in records:
        by_subject.setdefault(rec.subject_id, []).append(rec)

    late_total = sum(1 for rec in records if rec.status == "late")

    subject_summaries: list[SubjectAttendanceSummary] = []
    seen_subject_ids = set()

    for subj in subjects:
        seen_subject_ids.add(subj.id)
        subj_recs = by_subject.get(subj.id, [])
        subj_present = sum(1 for r in subj_recs if r.status == "present")
        subj_late = sum(1 for r in subj_recs if r.status == "late")
        subj_absent = sum(1 for r in subj_recs if r.status == "absent")
        subj_attended = subj_present + subj_late
        subj_total = len(subj_recs)
        subj_pct = round((subj_attended / subj_total) * 100, 1) if subj_total > 0 else 0.0
        subject_summaries.append(
            SubjectAttendanceSummary(
                subject_id=subj.id,
                subject_name=subj.subject_name,
                subject_code=subj.subject_code,
                total_classes=subj_total,
                attended_classes=subj_attended,
                absent_classes=subj_absent,
                late_classes=subj_late,
                percentage=subj_pct,
            )
        )

    # Include any extra subjects where attendance was recorded
    for subj_id, subj_recs in by_subject.items():
        if subj_id in seen_subject_ids:
            continue
        subj = subj_recs[0].subject
        subj_present = sum(1 for r in subj_recs if r.status == "present")
        subj_late = sum(1 for r in subj_recs if r.status == "late")
        subj_absent = sum(1 for r in subj_recs if r.status == "absent")
        subj_attended = subj_present + subj_late
        subj_total = len(subj_recs)
        subj_pct = round((subj_attended / subj_total) * 100, 1) if subj_total > 0 else 0.0
        subject_summaries.append(
            SubjectAttendanceSummary(
                subject_id=subj.id,
                subject_name=subj.subject_name,
                subject_code=subj.subject_code,
                total_classes=subj_total,
                attended_classes=subj_attended,
                absent_classes=subj_absent,
                late_classes=subj_late,
                percentage=subj_pct,
            )
        )

    return StudentAttendanceOverview(
        total_classes=total,
        attended_classes=attended,
        absent_classes=absent,
        late_classes=late_total,
        overall_percentage=overall_pct,
        subjects=subject_summaries,
    )


@router.get("", response_model=list[AttendanceResponse])
def list_attendance(
    subject_id: int | None = Query(default=None),
    attendance_date: dt_date | None = Query(default=None, alias="date"),
    student_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List attendance records scoped by user role."""
    query = db.query(Attendance)

    if current_user.role == "student":
        own = get_current_student(db, current_user)
        if student_id is not None and student_id != own.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Students can only view their own attendance records.",
            )
        query = query.filter(Attendance.student_id == own.id)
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
            query = query.filter(Attendance.subject_id.in_(assigned_ids))

    if subject_id is not None:
        query = query.filter(Attendance.subject_id == subject_id)
    if attendance_date is not None:
        query = query.filter(Attendance.date == attendance_date)
    if student_id is not None and current_user.role != "student":
        query = query.filter(Attendance.student_id == student_id)

    records = query.order_by(Attendance.date.desc(), Attendance.id.asc()).all()
    return [_serialize_attendance(r) for r in records]


@router.post("", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
def create_attendance(
    payload: AttendanceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """Create a single attendance entry while preventing duplicates per student, subject, and date."""
    if payload.date > dt_date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Attendance date cannot be in the future.",
        )

    subject = db.query(Subject).filter(Subject.id == payload.subject_id).first()
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    faculty_id = subject.faculty_id
    if current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        ensure_faculty_subject_access(db, faculty, payload.subject_id)
        faculty_id = faculty.id

    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    duplicate = (
        db.query(Attendance)
        .filter(
            Attendance.student_id == payload.student_id,
            Attendance.subject_id == payload.subject_id,
            Attendance.date == payload.date,
        )
        .first()
    )
    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Attendance already recorded for this student, subject, and date.",
        )

    record = Attendance(
        student_id=payload.student_id,
        subject_id=payload.subject_id,
        faculty_id=faculty_id,
        date=payload.date,
        status=payload.status,
    )
    db.add(record)
    db.flush()
    sync_student_risk(db, payload.student_id)
    db.commit()
    db.refresh(record)
    return _serialize_attendance(record)


@router.post("/bulk", response_model=list[AttendanceResponse])
def bulk_upsert_attendance(
    payload: AttendanceBulkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """Save or update a full attendance session for a subject and date."""
    if payload.date > dt_date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Attendance date cannot be in the future.",
        )

    subject = db.query(Subject).filter(Subject.id == payload.subject_id).first()
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    faculty_id = subject.faculty_id
    if current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        ensure_faculty_subject_access(db, faculty, payload.subject_id)
        faculty_id = faculty.id

    seen_students: set[int] = set()
    saved_records: list[Attendance] = []

    for entry in payload.records:
        if entry.student_id in seen_students:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Duplicate student_id {entry.student_id} in attendance payload.",
            )
        seen_students.add(entry.student_id)

        student = db.query(Student).filter(Student.id == entry.student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student {entry.student_id} not found.",
            )

        existing = (
            db.query(Attendance)
            .filter(
                Attendance.student_id == entry.student_id,
                Attendance.subject_id == payload.subject_id,
                Attendance.date == payload.date,
            )
            .first()
        )
        if existing:
            existing.status = entry.status
            if faculty_id is not None:
                existing.faculty_id = faculty_id
            saved_records.append(existing)
        else:
            record = Attendance(
                student_id=entry.student_id,
                subject_id=payload.subject_id,
                faculty_id=faculty_id,
                date=payload.date,
                status=entry.status,
            )
            db.add(record)
            saved_records.append(record)

    db.flush()
    for stu_id in seen_students:
        sync_student_risk(db, stu_id)

    db.commit()
    for rec in saved_records:
        db.refresh(rec)

    return [_serialize_attendance(rec) for rec in saved_records]


@router.put("/{attendance_id}", response_model=AttendanceResponse)
def update_attendance(
    attendance_id: int,
    payload: AttendanceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """Edit an existing attendance record with role and subject authorization."""
    record = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attendance record not found.",
        )

    if current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        ensure_faculty_subject_access(db, faculty, record.subject_id)
        record.faculty_id = faculty.id

    record.status = payload.status
    db.flush()
    sync_student_risk(db, record.student_id)
    db.commit()
    db.refresh(record)
    return _serialize_attendance(record)
