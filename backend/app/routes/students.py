from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user, hash_password, require_roles
from app.database import get_db
from app.models.department import Department
from app.models.student import Student
from app.models.user import User
from app.routes.helpers import (
    get_current_faculty,
    get_current_student,
    get_faculty_assigned_students,
    serialize_student,
)
from app.schemas.student import StudentCreate, StudentResponse, StudentUpdate
from app.services.risk_service import sync_student_risk

router = APIRouter(prefix="/api/students", tags=["Students"])


@router.get("/me", response_model=StudentResponse)
def get_my_student_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("student")),
):
    """Return the authenticated student's own profile."""
    student = get_current_student(db, current_user)
    return serialize_student(db, student)


@router.get("", response_model=list[StudentResponse])
def list_students(
    search: str | None = Query(default=None),
    department_id: int | None = Query(default=None),
    risk: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """
    List students.
    Admin sees all students; faculty sees only students in their assigned subjects.
    """
    if current_user.role == "admin":
        students = db.query(Student).order_by(Student.enrollment_number.asc()).all()
    else:
        faculty = get_current_faculty(db, current_user)
        students = get_faculty_assigned_students(db, faculty.id)

    results = [serialize_student(db, stu) for stu in students]

    if search:
        q = search.strip().lower()
        results = [
            s
            for s in results
            if q in s.full_name.lower()
            or q in s.enrollment_number.lower()
            or (s.email and q in s.email.lower())
        ]
    if department_id is not None:
        results = [s for s in results if s.department_id == department_id]
    if risk and risk.lower() != "all":
        results = [s for s in results if s.risk_level.lower() == risk.lower()]

    return results


@router.get("/{student_id}", response_model=StudentResponse)
def get_student(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve a single student profile respecting role authorization."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    if current_user.role == "student":
        own = get_current_student(db, current_user)
        if own.id != student.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Students can only access their own records.",
            )
    elif current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        allowed_ids = {s.id for s in get_faculty_assigned_students(db, faculty.id)}
        if student.id not in allowed_ids:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Student is not enrolled in your assigned subjects.",
            )

    return serialize_student(db, student)


@router.post("", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def create_student(
    payload: StudentCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Create a new student (and linked user account if email is provided)."""
    department = db.query(Department).filter(Department.id == payload.department_id).first()
    if not department:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    enrollment = payload.enrollment_number.strip().upper()
    if (
        db.query(Student)
        .filter(Student.enrollment_number == enrollment)
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Enrollment number already exists.",
        )

    user_id: int | None = None
    if payload.email:
        normalized_email = payload.email.strip().lower()
        if db.query(User).filter(User.email == normalized_email).first():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A user with this email already exists.",
            )
        user = User(
            full_name=payload.full_name.strip(),
            email=normalized_email,
            password_hash=hash_password(payload.password or "Student@123"),
            role="student",
            is_active=True,
        )
        db.add(user)
        db.flush()
        user_id = user.id

    student = Student(
        user_id=user_id,
        full_name=payload.full_name.strip(),
        enrollment_number=enrollment,
        department_id=payload.department_id,
        semester=payload.semester,
        section=payload.section.strip().upper(),
        cgpa=payload.cgpa,
        phone=payload.phone,
        address=payload.address,
    )
    db.add(student)
    db.flush()
    sync_student_risk(db, student.id)
    db.commit()
    db.refresh(student)
    return serialize_student(db, student)


@router.put("/{student_id}", response_model=StudentResponse)
def update_student(
    student_id: int,
    payload: StudentUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Update a student record (admin only)."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    if payload.department_id is not None:
        if not db.query(Department).filter(Department.id == payload.department_id).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Department not found.",
            )
        student.department_id = payload.department_id

    if payload.enrollment_number is not None:
        enroll = payload.enrollment_number.strip().upper()
        conflict = (
            db.query(Student)
            .filter(Student.enrollment_number == enroll, Student.id != student_id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Enrollment number already exists.",
            )
        student.enrollment_number = enroll

    if payload.full_name is not None:
        student.full_name = payload.full_name.strip()
        if student.user:
            student.user.full_name = payload.full_name.strip()

    if payload.email is not None and student.user:
        normalized_email = payload.email.strip().lower()
        conflict = (
            db.query(User)
            .filter(User.email == normalized_email, User.id != student.user.id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already in use.",
            )
        student.user.email = normalized_email

    if payload.semester is not None:
        student.semester = payload.semester
    if payload.section is not None:
        student.section = payload.section.strip().upper()
    if payload.cgpa is not None:
        student.cgpa = payload.cgpa
    if payload.phone is not None:
        student.phone = payload.phone
    if payload.address is not None:
        student.address = payload.address

    db.flush()
    sync_student_risk(db, student.id)
    db.commit()
    db.refresh(student)
    return serialize_student(db, student)


@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_student(
    student_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Delete a student and any linked student user account (admin only)."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    linked_user = student.user
    db.delete(student)
    if linked_user:
        db.delete(linked_user)
    db.commit()
