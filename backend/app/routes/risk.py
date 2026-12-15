import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.database import get_db
from app.models.student import Student
from app.models.user import User
from app.routes.helpers import (
    get_current_faculty,
    get_current_student,
    get_faculty_assigned_students,
)
from app.schemas.risk import (
    RiskPredictRequest,
    RiskPredictResponse,
    StudentRiskResponse,
)
from app.services.academic_service import (
    get_student_attendance_stats,
    get_student_marks_stats,
)
from app.services.risk_service import calculate_rule_based_risk, sync_student_risk

router = APIRouter(prefix="/api/risk", tags=["Student Risk"])


def _serialize_student_risk(db: Session, student: Student) -> StudentRiskResponse:
    risk = student.risk_profile or sync_student_risk(db, student.id)
    total_classes, attended_classes, _, attendance_pct = get_student_attendance_stats(
        db, student.id
    )
    avg_marks, backlogs, _ = get_student_marks_stats(db, student.id)

    try:
        recs = json.loads(risk.recommendations) if risk else []
    except json.JSONDecodeError:
        recs = []

    return StudentRiskResponse(
        id=risk.id,
        student_id=student.id,
        enrollment_number=student.enrollment_number,
        student_name=student.display_name,
        department_code=student.department.department_code,
        attendance_percentage=attendance_pct,
        cgpa=round(student.cgpa, 2),
        backlogs=backlogs,
        total_classes=total_classes,
        attended_classes=attended_classes,
        average_marks=avg_marks,
        risk_level=risk.risk_level,
        risk_score=risk.risk_score,
        recommendations=recs,
        updated_at=risk.updated_at,
    )


@router.get("/me", response_model=StudentRiskResponse)
def get_my_risk_assessment(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("student")),
):
    """Return the authenticated student's stored academic risk assessment."""
    student = get_current_student(db, current_user)
    if not student.risk_profile:
        sync_student_risk(db, student.id)
        db.commit()
        db.refresh(student)
    return _serialize_student_risk(db, student)


@router.get("/students", response_model=list[StudentRiskResponse])
def list_student_risks(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """List risk profiles for all students (admin) or assigned students (faculty)."""
    if current_user.role == "admin":
        students = db.query(Student).order_by(Student.enrollment_number.asc()).all()
    else:
        faculty = get_current_faculty(db, current_user)
        students = get_faculty_assigned_students(db, faculty.id)

    missing_risk = [stu for stu in students if not stu.risk_profile]
    if missing_risk:
        for stu in missing_risk:
            sync_student_risk(db, stu.id)
        db.commit()
        for stu in missing_risk:
            db.refresh(stu)

    return [_serialize_student_risk(db, stu) for stu in students]


@router.post("/predict", response_model=RiskPredictResponse)
def predict_risk(
    payload: RiskPredictRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """
    Run rule-based risk evaluation and optionally persist the assessment
    for a target student in SQLite.
    """
    risk_level, risk_score, recommendations = calculate_rule_based_risk(
        attendance=payload.attendance,
        cgpa=payload.cgpa,
        backlogs=payload.backlogs,
        study_hours=payload.study_hours,
    )

    saved_student_id: int | None = None
    if payload.student_id is not None:
        student = db.query(Student).filter(Student.id == payload.student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student not found.",
            )
        if current_user.role == "faculty":
            faculty = get_current_faculty(db, current_user)
            allowed_ids = {
                s.id for s in get_faculty_assigned_students(db, faculty.id)
            }
            if student.id not in allowed_ids:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Student is not in your assigned classes.",
                )

        # Store the calculated score and recommendations in SQLite
        from datetime import datetime, timezone

        from app.models.student_risk import StudentRisk

        record = (
            db.query(StudentRisk).filter(StudentRisk.student_id == student.id).first()
        )
        now = datetime.now(timezone.utc)
        if record:
            record.risk_level = risk_level
            record.risk_score = risk_score
            record.recommendations = json.dumps(recommendations)
            record.updated_at = now
        else:
            record = StudentRisk(
                student_id=student.id,
                risk_level=risk_level,
                risk_score=risk_score,
                recommendations=json.dumps(recommendations),
                updated_at=now,
            )
            db.add(record)
        db.commit()
        saved_student_id = student.id

    return RiskPredictResponse(
        risk_level=risk_level,
        risk_score=risk_score,
        recommendations=recommendations,
        model_type="rule_based_v1",
        saved_for_student_id=saved_student_id,
    )


@router.post("/assess/{student_id}", response_model=StudentRiskResponse)
def recalculate_student_risk(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "faculty")),
):
    """Recalculate and store a student's risk assessment from SQLite records."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    if current_user.role == "faculty":
        faculty = get_current_faculty(db, current_user)
        allowed_ids = {s.id for s in get_faculty_assigned_students(db, faculty.id)}
        if student.id not in allowed_ids:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Student is not in your assigned classes.",
            )

    sync_student_risk(db, student.id)
    db.commit()
    db.refresh(student)
    return _serialize_student_risk(db, student)
