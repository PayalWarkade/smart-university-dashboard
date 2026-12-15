from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_roles
from app.database import get_db
from app.models.department import Department
from app.models.faculty import Faculty
from app.models.subject import Subject
from app.models.user import User
from app.routes.helpers import (
    get_current_faculty,
    get_current_student,
    serialize_subject,
)
from app.schemas.subject import (
    SubjectAssignFaculty,
    SubjectCreate,
    SubjectResponse,
    SubjectUpdate,
)

router = APIRouter(prefix="/api/subjects", tags=["Subjects"])


@router.get("", response_model=list[SubjectResponse])
def list_subjects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    List subjects scoped by role:
    - Admin: all subjects
    - Faculty: only subjects assigned to the authenticated faculty member
    - Student: subjects in the student's department and semester
    """
    query = db.query(Subject)

    if current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        query = query.filter(Subject.faculty_id == faculty.id)
    elif current_user.role == "student":
        student = get_current_student(db, current_user)
        query = query.filter(
            Subject.department_id == student.department_id,
            Subject.semester == student.semester,
        )

    subjects = query.order_by(Subject.subject_code.asc()).all()
    return [serialize_subject(db, subj) for subj in subjects]


@router.post("", response_model=SubjectResponse, status_code=status.HTTP_201_CREATED)
def create_subject(
    payload: SubjectCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Create a subject (admin only)."""
    if not db.query(Department).filter(Department.id == payload.department_id).first():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    if payload.faculty_id is not None:
        if not db.query(Faculty).filter(Faculty.id == payload.faculty_id).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assigned faculty not found.",
            )

    code = payload.subject_code.strip().upper()
    if db.query(Subject).filter(Subject.subject_code == code).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Subject code already exists.",
        )

    subject = Subject(
        subject_name=payload.subject_name.strip(),
        subject_code=code,
        department_id=payload.department_id,
        semester=payload.semester,
        faculty_id=payload.faculty_id,
    )
    db.add(subject)
    db.commit()
    db.refresh(subject)
    return serialize_subject(db, subject)


@router.put("/{subject_id}", response_model=SubjectResponse)
def update_subject(
    subject_id: int,
    payload: SubjectUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Update a subject (admin only)."""
    subject = db.query(Subject).filter(Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    if payload.department_id is not None:
        if not db.query(Department).filter(Department.id == payload.department_id).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Department not found.",
            )
        subject.department_id = payload.department_id

    if payload.faculty_id is not None:
        if not db.query(Faculty).filter(Faculty.id == payload.faculty_id).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Faculty member not found.",
            )
        subject.faculty_id = payload.faculty_id

    if payload.subject_name is not None:
        subject.subject_name = payload.subject_name.strip()
    if payload.subject_code is not None:
        code = payload.subject_code.strip().upper()
        conflict = (
            db.query(Subject)
            .filter(Subject.subject_code == code, Subject.id != subject_id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Subject code already exists.",
            )
        subject.subject_code = code
    if payload.semester is not None:
        subject.semester = payload.semester

    db.commit()
    db.refresh(subject)
    return serialize_subject(db, subject)


@router.patch("/{subject_id}/assign", response_model=SubjectResponse)
def assign_faculty_to_subject(
    subject_id: int,
    payload: SubjectAssignFaculty,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Assign or unassign a faculty member to a subject (admin only)."""
    subject = db.query(Subject).filter(Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    if payload.faculty_id is not None:
        if not db.query(Faculty).filter(Faculty.id == payload.faculty_id).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Faculty member not found.",
            )

    subject.faculty_id = payload.faculty_id
    db.commit()
    db.refresh(subject)
    return serialize_subject(db, subject)


@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Delete a subject (admin only)."""
    subject = db.query(Subject).filter(Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    db.delete(subject)
    db.commit()
