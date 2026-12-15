from app.models.announcement import Announcement
from app.models.attendance import Attendance
from app.models.department import Department
from app.models.faculty import Faculty
from app.models.mark import Mark
from app.models.setting import UniversitySettings
from app.models.student import Student
from app.models.student_risk import StudentRisk
from app.models.subject import Subject
from app.models.user import User

__all__ = [
    "User",
    "Department",
    "Student",
    "Faculty",
    "Subject",
    "Attendance",
    "Mark",
    "Announcement",
    "StudentRisk",
    "UniversitySettings",
]
