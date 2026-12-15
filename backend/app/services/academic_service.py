from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.attendance import Attendance
from app.models.mark import Mark
from app.models.student import Student


def compute_grade(percentage: float) -> str:
    """Map percentage score (0-100) to letter grade."""
    if percentage >= 90:
        return "A+"
    if percentage >= 80:
        return "A"
    if percentage >= 70:
        return "B+"
    if percentage >= 60:
        return "B"
    if percentage >= 50:
        return "C"
    if percentage >= 40:
        return "D"
    return "F"


def get_student_attendance_stats(db: Session, student_id: int) -> tuple[int, int, int, float]:
    """Return (total_classes, attended_classes, absent_classes, percentage) for a student."""
    rows = (
        db.query(Attendance.status, func.count(Attendance.id))
        .filter(Attendance.student_id == student_id)
        .group_by(Attendance.status)
        .all()
    )
    counts = {status_name: count for status_name, count in rows}
    present = counts.get("present", 0)
    late = counts.get("late", 0)
    absent = counts.get("absent", 0)
    attended = present + late
    total = attended + absent
    percentage = round((attended / total) * 100, 1) if total > 0 else 0.0
    return total, attended, absent, percentage


def get_student_marks_stats(db: Session, student_id: int) -> tuple[float, int, float]:
    """Return (average_percentage, active_backlogs, computed_cgpa) from recorded marks."""
    marks = db.query(Mark).filter(Mark.student_id == student_id).all()
    if not marks:
        return 0.0, 0, 0.0

    percentages = [
        (m.obtained_marks / m.total_marks) * 100
        for m in marks
        if m.total_marks > 0
    ]
    if not percentages:
        return 0.0, 0, 0.0

    avg_pct = round(sum(percentages) / len(percentages), 1)
    # Group by subject average to count active backlogs (subject average < 40%)
    subject_totals: dict[int, list[float]] = {}
    for m in marks:
        if m.total_marks > 0:
            subject_totals.setdefault(m.subject_id, []).append(
                (m.obtained_marks / m.total_marks) * 100
            )
    backlogs = sum(
        1
        for pcts in subject_totals.values()
        if (sum(pcts) / len(pcts)) < 40.0
    )
    computed_cgpa = round(min(10.0, avg_pct / 10.0), 2)
    return avg_pct, backlogs, computed_cgpa


def recalculate_student_cgpa(db: Session, student_id: int) -> float:
    """Recompute and persist student's CGPA when marks records exist."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        return 0.0

    marks_count = db.query(Mark).filter(Mark.student_id == student_id).count()
    if marks_count > 0:
        _, _, computed_cgpa = get_student_marks_stats(db, student_id)
        student.cgpa = computed_cgpa
        db.flush()
    return round(student.cgpa, 2)
