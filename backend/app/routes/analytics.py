from collections import defaultdict

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.database import get_db
from app.models.announcement import Announcement
from app.models.attendance import Attendance
from app.models.department import Department
from app.models.faculty import Faculty
from app.models.student import Student
from app.models.subject import Subject
from app.models.user import User
from app.routes.helpers import (
    get_current_faculty,
    get_current_student,
    get_faculty_assigned_students,
    serialize_student,
    serialize_subject,
)
from app.schemas.analytics import (
    AcademicDistributionPoint,
    AdminAnalyticsResponse,
    AttendanceTrendPoint,
    DepartmentMetricPoint,
    RiskDistributionPoint,
)
from app.services.academic_service import (
    get_student_attendance_stats,
    get_student_marks_stats,
)

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/overview", response_model=AdminAnalyticsResponse)
def get_admin_analytics(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Compute university-wide analytics directly from SQLite tables (admin only)."""
    students = db.query(Student).all()
    departments = db.query(Department).order_by(Department.department_code.asc()).all()
    total_students = len(students)
    total_faculty = db.query(Faculty).count()
    total_subjects = db.query(Subject).count()

    student_attendances: dict[int, float] = {}
    low_risk = 0
    medium_risk = 0
    high_risk = 0
    shortage_count = 0

    for stu in students:
        _, _, _, att_pct = get_student_attendance_stats(db, stu.id)
        student_attendances[stu.id] = att_pct
        if att_pct < 75.0:
            shortage_count += 1

        level = stu.risk_profile.risk_level if stu.risk_profile else "Low"
        if level == "High":
            high_risk += 1
        elif level == "Medium":
            medium_risk += 1
        else:
            low_risk += 1

    average_attendance = (
        round(sum(student_attendances.values()) / total_students, 1)
        if total_students > 0
        else 0.0
    )
    average_cgpa = (
        round(sum(s.cgpa for s in students) / total_students, 2)
        if total_students > 0
        else 0.0
    )
    at_risk = medium_risk + high_risk
    high_risk_pct = (
        round((high_risk / total_students) * 100, 1) if total_students > 0 else 0.0
    )

    # Monthly attendance trends ordered chronologically
    all_attendance = db.query(Attendance).order_by(Attendance.date.asc()).all()
    monthly_totals: dict[tuple[int, int, str], list[int]] = defaultdict(lambda: [0, 0])
    for rec in all_attendance:
        key = (rec.date.year, rec.date.month, rec.date.strftime("%b"))
        monthly_totals[key][1] += 1
        if rec.status in ("present", "late"):
            monthly_totals[key][0] += 1

    attendance_trends = [
        AttendanceTrendPoint(
            month=label,
            attendance=round((attended / total) * 100, 1) if total > 0 else 0.0,
        )
        for (_, _, label), (attended, total) in sorted(monthly_totals.items())
    ]

    # Department metrics
    department_metrics: list[DepartmentMetricPoint] = []
    for dept in departments:
        dept_students = [s for s in students if s.department_id == dept.id]
        if not dept_students:
            continue
        dept_cgpa = round(
            sum(s.cgpa for s in dept_students) / len(dept_students), 2
        )
        dept_att = round(
            sum(student_attendances[s.id] for s in dept_students) / len(dept_students),
            1,
        )
        department_metrics.append(
            DepartmentMetricPoint(
                department=dept.department_code,
                cgpa=dept_cgpa,
                attendance=dept_att,
                student_count=len(dept_students),
            )
        )

    risk_distribution = [
        RiskDistributionPoint(name="Low Risk", value=low_risk, color="#A78BFA"),
        RiskDistributionPoint(name="Medium Risk", value=medium_risk, color="#EBC47C"),
        RiskDistributionPoint(name="High Risk", value=high_risk, color="#E69AAB"),
    ]

    excellent = sum(1 for s in students if s.cgpa >= 8.0)
    average = sum(1 for s in students if 6.0 <= s.cgpa < 8.0)
    needs_improvement = sum(1 for s in students if s.cgpa < 6.0)
    academic_distribution = [
        AcademicDistributionPoint(name="Excellent", value=excellent),
        AcademicDistributionPoint(name="Average", value=average),
        AcademicDistributionPoint(name="Needs Improvement", value=needs_improvement),
    ]

    return AdminAnalyticsResponse(
        total_students=total_students,
        total_faculty=total_faculty,
        total_departments=len(departments),
        total_subjects=total_subjects,
        average_attendance=average_attendance,
        average_cgpa=average_cgpa,
        at_risk_students=at_risk,
        high_risk_students=high_risk,
        high_risk_percentage=high_risk_pct,
        attendance_shortage_count=shortage_count,
        attendance_trends=attendance_trends,
        risk_distribution=risk_distribution,
        department_metrics=department_metrics,
        academic_distribution=academic_distribution,
    )


@router.get("/faculty-dashboard")
def get_faculty_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("faculty")),
):
    """Return live dashboard summary scoped to the authenticated faculty member."""
    faculty = get_current_faculty(db, current_user)
    subjects = (
        db.query(Subject)
        .filter(Subject.faculty_id == faculty.id)
        .order_by(Subject.subject_code.asc())
        .all()
    )
    assigned_students = get_faculty_assigned_students(db, faculty.id)
    serialized_subjects = [serialize_subject(db, subj) for subj in subjects]
    serialized_students = [serialize_student(db, stu) for stu in assigned_students]

    avg_attendance = (
        round(
            sum(s.attendance_percentage for s in serialized_students)
            / len(serialized_students),
            1,
        )
        if serialized_students
        else 0.0
    )
    at_risk = [
        s for s in serialized_students if s.risk_level in ("Medium", "High")
    ]

    return {
        "assigned_students_count": len(serialized_students),
        "assigned_subjects_count": len(serialized_subjects),
        "average_attendance": avg_attendance,
        "at_risk_count": len(at_risk),
        "subjects": serialized_subjects,
        "at_risk_students": at_risk,
    }


@router.get("/student-dashboard")
def get_student_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("student")),
):
    """Return live dashboard summary scoped to the authenticated student."""
    student = get_current_student(db, current_user)
    _, _, _, overall_att = get_student_attendance_stats(db, student.id)
    avg_marks_pct, active_backlogs, _ = get_student_marks_stats(db, student.id)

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
    by_subject: dict[int, list[Attendance]] = defaultdict(list)
    for rec in records:
        by_subject[rec.subject_id].append(rec)

    subject_attendance = []
    for subj in subjects:
        recs = by_subject.get(subj.id, [])
        attended = sum(1 for r in recs if r.status in ("present", "late"))
        pct = round((attended / len(recs)) * 100, 1) if recs else 0.0
        subject_attendance.append(
            {
                "subject_id": subj.id,
                "subject_name": subj.subject_name,
                "subject_code": subj.subject_code,
                "attendance": pct,
            }
        )

    notices = (
        db.query(Announcement)
        .filter(Announcement.target_role.in_(["all", "student"]))
        .order_by(Announcement.created_at.desc())
        .limit(4)
        .all()
    )

    risk_level = student.risk_profile.risk_level if student.risk_profile else "Low"
    risk_score = student.risk_profile.risk_score if student.risk_profile else 0.0

    return {
        "attendance_percentage": overall_att,
        "cgpa": round(student.cgpa, 2),
        "average_marks": avg_marks_pct,
        "active_backlogs": active_backlogs,
        "enrolled_subjects_count": len(subjects),
        "risk_level": risk_level,
        "risk_score": risk_score,
        "subject_attendance": subject_attendance,
        "recent_announcements": [
            {
                "id": n.id,
                "title": n.title,
                "description": n.description,
                "category": n.category,
                "priority": n.priority,
                "created_at": n.created_at,
            }
            for n in notices
        ],
    }
