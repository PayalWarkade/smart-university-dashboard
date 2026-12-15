from app.services.academic_service import (
    compute_grade,
    get_student_attendance_stats,
    get_student_marks_stats,
    recalculate_student_cgpa,
)
from app.services.risk_service import calculate_rule_based_risk, sync_student_risk
from app.services.seed_service import create_tables, ensure_default_settings, seed_initial_data

__all__ = [
    "compute_grade",
    "get_student_attendance_stats",
    "get_student_marks_stats",
    "recalculate_student_cgpa",
    "calculate_rule_based_risk",
    "sync_student_risk",
    "create_tables",
    "ensure_default_settings",
    "seed_initial_data",
]
