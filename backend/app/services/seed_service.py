import os
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.database import Base, engine
from app.models.announcement import Announcement
from app.models.attendance import Attendance
from app.models.department import Department
from app.models.faculty import Faculty
from app.models.mark import Mark
from app.models.setting import UniversitySettings
from app.models.student import Student
from app.models.subject import Subject
from app.models.user import User
from app.services.academic_service import recalculate_student_cgpa
from app.services.risk_service import sync_student_risk


def create_tables() -> None:
    """Create all database tables if they do not exist."""
    Base.metadata.create_all(bind=engine)


def ensure_default_settings(db: Session) -> UniversitySettings:
    """Ensure a default UniversitySettings row exists."""
    record = db.query(UniversitySettings).first()
    if not record:
        record = UniversitySettings(
            university_name="Smart University",
            attendance_threshold=75.0,
            attendance_alerts=True,
            risk_alerts=True,
            email_notifications=False,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
    return record


def seed_initial_data(db: Session) -> bool:
    """
    Seed initial admin and sample university data when the database is empty.

    Returns True if seeding ran, False if users already existed.
    In production, ADMIN_EMAIL and ADMIN_PASSWORD must be provided via env vars
    and sample demo accounts are not created automatically.
    """
    create_tables()
    ensure_default_settings(db)

    if db.query(User).count() > 0:
        return False

    is_prod = settings.ENVIRONMENT.lower() == "production"
    admin_email = os.getenv("ADMIN_EMAIL", "").strip()
    admin_password = os.getenv("ADMIN_PASSWORD", "").strip()

    if is_prod:
        if not admin_email or not admin_password:
            raise RuntimeError(
                "ADMIN_EMAIL and ADMIN_PASSWORD must be configured in production."
            )
        admin_user = User(
            full_name="System Administrator",
            email=admin_email,
            password_hash=hash_password(admin_password),
            role="admin",
            is_active=True,
        )
        db.add(admin_user)
        db.commit()
        return True

    # Development seed credentials
    dev_admin_email = admin_email or "admin@unismart.edu"
    dev_admin_password = admin_password or "Admin@123"

    admin_user = User(
        full_name="Dr. Vikram Rao",
        email=dev_admin_email,
        password_hash=hash_password(dev_admin_password),
        role="admin",
        is_active=True,
    )
    db.add(admin_user)
    db.flush()

    # Departments
    dept_specs = [
        ("Computer Science & Engineering", "CSE"),
        ("Artificial Intelligence & Data Science", "AI & DS"),
        ("Artificial Intelligence & Machine Learning", "AI & ML"),
        ("Information Technology", "IT"),
        ("Electronics & Communication Engineering", "ECE"),
    ]
    departments: dict[str, Department] = {}
    for name, code in dept_specs:
        dept = Department(department_name=name, department_code=code)
        db.add(dept)
        departments[code] = dept
    db.flush()

    # Faculty accounts (dev password: Faculty@123)
    faculty_password_hash = hash_password("Faculty@123")
    faculty_specs = [
        ("Dr. Amit Sharma", "amit.sharma@unismart.edu", "FAC001", "CSE", "Professor", "+91-9876501001", "Active"),
        ("Dr. Neha Verma", "neha.verma@unismart.edu", "FAC002", "AI & DS", "Associate Professor", "+91-9876501002", "Active"),
        ("Rahul Mishra", "rahul.mishra@unismart.edu", "FAC003", "AI & ML", "Assistant Professor", "+91-9876501003", "Active"),
        ("Priya Gupta", "priya.gupta@unismart.edu", "FAC004", "IT", "Assistant Professor", "+91-9876501004", "On Leave"),
        ("Dr. Anjali Patel", "anjali.patel@unismart.edu", "FAC005", "ECE", "Professor", "+91-9876501005", "Active"),
    ]
    faculty_map: dict[str, Faculty] = {}
    for full_name, email, emp_id, dept_code, designation, phone, f_status in faculty_specs:
        user = User(
            full_name=full_name,
            email=email,
            password_hash=faculty_password_hash,
            role="faculty",
            is_active=True,
        )
        db.add(user)
        db.flush()
        fac = Faculty(
            user_id=user.id,
            employee_id=emp_id,
            department_id=departments[dept_code].id,
            designation=designation,
            phone=phone,
            status=f_status,
        )
        db.add(fac)
        faculty_map[emp_id] = fac
    db.flush()

    # Subjects
    subject_specs = [
        ("Machine Learning", "CS501", "CSE", 5, "FAC001"),
        ("Database Management", "CS502", "CSE", 5, "FAC001"),
        ("Operating Systems", "CS503", "CSE", 5, "FAC001"),
        ("Data Science", "AD501", "AI & DS", 5, "FAC002"),
        ("Neural Networks", "AM501", "AI & ML", 5, "FAC003"),
        ("Computer Networks", "IT501", "IT", 5, "FAC004"),
        ("Digital Signal Processing", "EC501", "ECE", 5, "FAC005"),
    ]
    subjects: dict[str, Subject] = {}
    for s_name, s_code, dept_code, sem, emp_id in subject_specs:
        subj = Subject(
            subject_name=s_name,
            subject_code=s_code,
            department_id=departments[dept_code].id,
            semester=sem,
            faculty_id=faculty_map[emp_id].id,
        )
        db.add(subj)
        subjects[s_code] = subj
    db.flush()

    # Students (dev password: Student@123)
    student_password_hash = hash_password("Student@123")
    student_specs = [
        ("Aarav Sharma", "aarav.sharma@unismart.edu", "ST001", "CSE", 5, "A", "+91-9811100001", "Hostel Block A, Room 204"),
        ("Diya Nair", "diya.nair@unismart.edu", "ST002", "CSE", 5, "A", "+91-9811100002", "Sector 14, Campus Avenue"),
        ("Priya Verma", "priya.verma@unismart.edu", "ST003", "AI & DS", 5, "A", "+91-9811100003", "Hostel Block B, Room 112"),
        ("Rohan Mishra", "rohan.mishra@unismart.edu", "ST004", "AI & ML", 5, "A", "+91-9811100004", "Green Park, Lane 3"),
        ("Sneha Gupta", "sneha.gupta@unismart.edu", "ST005", "IT", 5, "A", "+91-9811100005", "Lakeview Residency, Apt 4B"),
        ("Aditya Patel", "aditya.patel@unismart.edu", "ST006", "ECE", 5, "A", "+91-9811100006", "Hostel Block C, Room 308"),
        ("Kabir Joshi", "kabir.joshi@unismart.edu", "ST007", "CSE", 5, "B", "+91-9811100007", "Campus Road, House 19"),
    ]
    students_map: dict[str, Student] = {}
    for full_name, email, enroll, dept_code, sem, sec, phone, addr in student_specs:
        user = User(
            full_name=full_name,
            email=email,
            password_hash=student_password_hash,
            role="student",
            is_active=True,
        )
        db.add(user)
        db.flush()
        stu = Student(
            user_id=user.id,
            full_name=full_name,
            enrollment_number=enroll,
            department_id=departments[dept_code].id,
            semester=sem,
            section=sec,
            cgpa=0.0,
            phone=phone,
            address=addr,
        )
        db.add(stu)
        students_map[enroll] = stu
    db.flush()

    # Sample attendance across recent days and earlier months for trend charts
    today = date.today()
    sample_dates = [
        today - timedelta(days=150),
        today - timedelta(days=120),
        today - timedelta(days=90),
        today - timedelta(days=60),
        today - timedelta(days=30),
        today - timedelta(days=10),
        today - timedelta(days=7),
        today - timedelta(days=5),
        today - timedelta(days=3),
        today - timedelta(days=1),
    ]

    attendance_profiles = {
        "ST001": ["present"] * 9 + ["late"],       # 100% attended
        "ST002": ["present"] * 7 + ["absent"] * 3, # 70%
        "ST003": ["present"] * 8 + ["absent"] * 2, # 80%
        "ST004": ["present"] * 6 + ["absent"] * 4, # 60%
        "ST005": ["present"] * 9 + ["absent"] * 1, # 90%
        "ST006": ["present"] * 5 + ["absent"] * 5, # 50%
        "ST007": ["present"] * 8 + ["late"] + ["absent"], # 90%
    }

    dept_subject_map = {
        "CSE": ["CS501", "CS502", "CS503"],
        "AI & DS": ["AD501"],
        "AI & ML": ["AM501"],
        "IT": ["IT501"],
        "ECE": ["EC501"],
    }

    for enroll, stu in students_map.items():
        dept_code = next(
            code for code, dept in departments.items() if dept.id == stu.department_id
        )
        subj_codes = dept_subject_map[dept_code]
        statuses = attendance_profiles[enroll]
        for s_idx, s_code in enumerate(subj_codes):
            subj = subjects[s_code]
            for d_idx, att_date in enumerate(sample_dates):
                status_val = statuses[(d_idx + s_idx) % len(statuses)]
                db.add(
                    Attendance(
                        student_id=stu.id,
                        subject_id=subj.id,
                        faculty_id=subj.faculty_id,
                        date=att_date,
                        status=status_val,
                    )
                )

    # Sample marks
    marks_seed = [
        ("ST001", "CS501", "Mid Semester 1", 100, 91),
        ("ST001", "CS502", "Mid Semester 1", 100, 88),
        ("ST001", "CS503", "Mid Semester 1", 100, 86),
        ("ST002", "CS501", "Mid Semester 1", 100, 74),
        ("ST002", "CS502", "Mid Semester 1", 100, 69),
        ("ST002", "CS503", "Mid Semester 1", 100, 72),
        ("ST003", "AD501", "Mid Semester 1", 100, 83),
        ("ST004", "AM501", "Mid Semester 1", 100, 64),
        ("ST005", "IT501", "Mid Semester 1", 100, 92),
        ("ST006", "EC501", "Mid Semester 1", 100, 36),
        ("ST007", "CS501", "Mid Semester 1", 100, 82),
        ("ST007", "CS502", "Mid Semester 1", 100, 79),
    ]
    for enroll, s_code, exam_type, total, obtained in marks_seed:
        db.add(
            Mark(
                student_id=students_map[enroll].id,
                subject_id=subjects[s_code].id,
                exam_type=exam_type,
                total_marks=total,
                obtained_marks=obtained,
            )
        )
    db.flush()

    for stu in students_map.values():
        recalculate_student_cgpa(db, stu.id)
        sync_student_risk(db, stu.id)

    # Sample announcements
    announcements_seed = [
        (
            "End Semester Examination Schedule",
            "The end semester examination timetable has been published. Students should review their subject dates and exam halls.",
            "all",
            "Examination",
            "Important",
        ),
        (
            "Campus Placement Training",
            "Aptitude and technical interview preparation sessions begin next Monday for fifth-semester students.",
            "student",
            "Placement",
            "Normal",
        ),
        (
            "Faculty Grade Submission Deadline",
            "All faculty members are requested to finalize Mid Semester 1 marks and attendance records by Friday.",
            "faculty",
            "Academic",
            "Important",
        ),
        (
            "University Technical Fest",
            "Registrations for the annual university technical fest and hackathon are now open across all departments.",
            "all",
            "Event",
            "Normal",
        ),
    ]
    for title, desc, target_role, category, priority in announcements_seed:
        db.add(
            Announcement(
                title=title,
                description=desc,
                created_by=admin_user.id,
                target_role=target_role,
                category=category,
                priority=priority,
            )
        )

    db.commit()
    return True
