import json
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.student import Student
from app.models.student_risk import StudentRisk
from app.services.academic_service import (
    get_student_attendance_stats,
    get_student_marks_stats,
)


def calculate_rule_based_risk(
    attendance: float,
    cgpa: float,
    backlogs: int,
    study_hours: float | None = None,
) -> tuple[str, float, list[str]]:
    """
    Transparent rule-based academic risk assessment (v1).

    Isolated service entrypoint so a trained scikit-learn classifier
    can replace or augment this calculation later without API changes.
    """
    score = 0.0
    recommendations: list[str] = []

    # Attendance weight (up to 40 points)
    if attendance < 60:
        score += 40
        recommendations.append(
            "Attendance is critically low (<60%). Prioritize attending upcoming classes."
        )
    elif attendance < 75:
        score += 25
        recommendations.append(
            "Improve classroom attendance to reach the 75% minimum requirement."
        )

    # CGPA weight (up to 35 points)
    if cgpa < 6.0:
        score += 35
        recommendations.append(
            "Seek faculty mentoring and focus on core subjects to raise CGPA above 6.0."
        )
    elif cgpa < 7.5:
        score += 15
        recommendations.append(
            "Revise coursework consistently to strengthen semester GPA."
        )

    # Active backlogs weight (up to 25 points)
    if backlogs >= 2:
        score += 25
        recommendations.append(
            "Create a structured backlog clearance schedule for failing subjects."
        )
    elif backlogs == 1:
        score += 15
        recommendations.append(
            "Prioritize clearing your active backlog in the upcoming examination."
        )

    # Optional study hours modifier (up to 10 points)
    if study_hours is not None and study_hours < 2.0:
        score += 10
        recommendations.append(
            "Establish a consistent daily self-study routine of at least 2 hours."
        )

    capped_score = float(min(100.0, max(0.0, round(score, 1))))

    if capped_score >= 60:
        risk_level = "High"
    elif capped_score >= 30:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    if not recommendations:
        recommendations.append("Maintain consistent attendance and academic performance.")

    return risk_level, capped_score, recommendations


def sync_student_risk(
    db: Session,
    student_id: int,
    study_hours: float | None = None,
) -> StudentRisk | None:
    """Recalculate a student's risk from SQLite records and persist it."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        return None

    _, _, _, attendance_pct = get_student_attendance_stats(db, student.id)
    _, backlogs, _ = get_student_marks_stats(db, student.id)

    risk_level, risk_score, recommendations = calculate_rule_based_risk(
        attendance=attendance_pct,
        cgpa=student.cgpa,
        backlogs=backlogs,
        study_hours=study_hours,
    )

    risk_record = (
        db.query(StudentRisk).filter(StudentRisk.student_id == student.id).first()
    )
    serialized_recs = json.dumps(recommendations)
    now = datetime.now(timezone.utc)

    if risk_record:
        risk_record.risk_level = risk_level
        risk_record.risk_score = risk_score
        risk_record.recommendations = serialized_recs
        risk_record.updated_at = now
    else:
        risk_record = StudentRisk(
            student_id=student.id,
            risk_level=risk_level,
            risk_score=risk_score,
            recommendations=serialized_recs,
            updated_at=now,
        )
        db.add(risk_record)

    db.flush()
    return risk_record
