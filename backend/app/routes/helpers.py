from fastapi import HTTPException, status
from sqlalchemy import func, tuple_
from sqlalchemy.orm import Session

from app.models.attendance import Attendance
from app.models.faculty import Faculty
from app.models.mark import Mark
from app.models.student import Student
from app.models.subject import Subject
from app.models.user import User
from app.schemas.faculty import FacultyResponse
from app.schemas.mark import MarkResponse
from app.schemas.student import StudentResponse
from app.schemas.subject import SubjectResponse
from app.services.academic_service import (
    compute_grade,
    get_student_attendance_stats,
)


def get_current_faculty(db: Session, current_user: User) -> Faculty:
    """Resolve the Faculty profile for the authenticated faculty user."""
    faculty = db.query(Faculty).filter(Faculty.user_id == current_user.id).first()
    if not faculty:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Faculty profile not found for this account.",
        )
    return faculty


def get_current_student(db: Session, current_user: User) -> Student:
    """Resolve the Student profile for the authenticated student user."""
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student profile not found for this account.",
        )
    return student


def ensure_faculty_subject_access(
    db: Session,
    faculty: Faculty,
    subject_id: int,
) -> Subject:
    """Ensure the subject exists and is assigned to the given faculty member."""
    subject = db.query(Subject).filter(Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )
    if subject.faculty_id != faculty.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not assigned to this subject.",
        )
    return subject


def get_faculty_assigned_students(db: Session, faculty_id: int) -> list[Student]:
    """Return students belonging to the (department, semester) pairs of a faculty's subjects."""
    assigned_pairs = (
        db.query(Subject.department_id, Subject.semester)
        .filter(Subject.faculty_id == faculty_id)
        .distinct()
        .all()
    )
    if not assigned_pairs:
        return []
    return (
        db.query(Student)
        .filter(tuple_(Student.department_id, Student.semester).in_(assigned_pairs))
        .all()
    )


def serialize_student(db: Session, student: Student) -> StudentResponse:
    """Serialize a Student ORM model into StudentResponse with live stats."""
    _, _, _, attendance_pct = get_student_attendance_stats(db, student.id)
    risk_level = student.risk_profile.risk_level if student.risk_profile else "Low"
    risk_score = student.risk_profile.risk_score if student.risk_profile else 0.0
    return StudentResponse(
        id=student.id,
        user_id=student.user_id,
        full_name=student.display_name,
        email=student.user.email if student.user else None,
        enrollment_number=student.enrollment_number,
        department_id=student.department_id,
        department_code=student.department.department_code,
        department_name=student.department.department_name,
        semester=student.semester,
        section=student.section,
        cgpa=round(student.cgpa, 2),
        phone=student.phone,
        address=student.address,
        attendance_percentage=attendance_pct,
        risk_level=risk_level,
        risk_score=risk_score,
    )


def serialize_faculty(db: Session, faculty: Faculty) -> FacultyResponse:
    """Serialize a Faculty ORM model into FacultyResponse."""
    subjects_count = (
        db.query(Subject).filter(Subject.faculty_id == faculty.id).count()
    )
    return FacultyResponse(
        id=faculty.id,
        user_id=faculty.user_id,
        full_name=faculty.user.full_name,
        email=faculty.user.email,
        employee_id=faculty.employee_id,
        department_id=faculty.department_id,
        department_code=faculty.department.department_code,
        department_name=faculty.department.department_name,
        designation=faculty.designation,
        phone=faculty.phone,
        status=faculty.status,
        assigned_subjects_count=subjects_count,
    )


def serialize_subject(db: Session, subject: Subject) -> SubjectResponse:
    """Serialize a Subject ORM model into SubjectResponse with enrollment & attendance stats."""
    enrolled_count = (
        db.query(Student)
        .filter(
            Student.department_id == subject.department_id,
            Student.semester == subject.semester,
        )
        .count()
    )

    att_rows = (
        db.query(Attendance.status, func.count(Attendance.id))
        .filter(Attendance.subject_id == subject.id)
        .group_by(Attendance.status)
        .all()
    )
    counts = {name: cnt for name, cnt in att_rows}
    attended = counts.get("present", 0) + counts.get("late", 0)
    total = attended + counts.get("absent", 0)
    avg_attendance = round((attended / total) * 100, 1) if total > 0 else 0.0

    return SubjectResponse(
        id=subject.id,
        subject_name=subject.subject_name,
        subject_code=subject.subject_code,
        department_id=subject.department_id,
        department_code=subject.department.department_code,
        department_name=subject.department.department_name,
        semester=subject.semester,
        faculty_id=subject.faculty_id,
        faculty_name=subject.faculty.user.full_name if subject.faculty else None,
        enrolled_students_count=enrolled_count,
        average_attendance=avg_attendance,
    )


def serialize_mark(mark: Mark) -> MarkResponse:
    """Serialize a Mark ORM model into MarkResponse."""
    percentage = round((mark.obtained_marks / mark.total_marks) * 100, 1)
    return MarkResponse(
        id=mark.id,
        student_id=mark.student_id,
        student_name=mark.student.display_name,
        enrollment_number=mark.student.enrollment_number,
        subject_id=mark.subject_id,
        subject_name=mark.subject.subject_name,
        subject_code=mark.subject.subject_code,
        exam_type=mark.exam_type,
        total_marks=mark.total_marks,
        obtained_marks=mark.obtained_marks,
        percentage=percentage,
        grade=compute_grade(percentage),
        status="Pass" if percentage >= 40.0 else "Fail",
        created_at=mark.created_at,
    )
