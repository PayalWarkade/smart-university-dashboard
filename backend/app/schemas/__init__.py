from app.schemas.analytics import AdminAnalyticsResponse
from app.schemas.announcement import AnnouncementCreate, AnnouncementResponse
from app.schemas.attendance import (
    AttendanceBulkCreate,
    AttendanceCreate,
    AttendanceResponse,
    AttendanceUpdate,
    StudentAttendanceOverview,
)
from app.schemas.auth import LoginRequest, TokenResponse, UserProfileResponse
from app.schemas.department import DepartmentCreate, DepartmentResponse, DepartmentUpdate
from app.schemas.faculty import FacultyCreate, FacultyResponse, FacultyUpdate
from app.schemas.mark import (
    MarkBulkCreate,
    MarkCreate,
    MarkResponse,
    MarkUpdate,
    StudentMarksOverview,
)
from app.schemas.risk import RiskPredictRequest, RiskPredictResponse, StudentRiskResponse
from app.schemas.setting import SettingsResponse, SettingsUpdate
from app.schemas.student import StudentCreate, StudentResponse, StudentUpdate
from app.schemas.subject import (
    SubjectAssignFaculty,
    SubjectCreate,
    SubjectResponse,
    SubjectUpdate,
)

__all__ = [
    "LoginRequest",
    "TokenResponse",
    "UserProfileResponse",
    "DepartmentCreate",
    "DepartmentUpdate",
    "DepartmentResponse",
    "StudentCreate",
    "StudentUpdate",
    "StudentResponse",
    "FacultyCreate",
    "FacultyUpdate",
    "FacultyResponse",
    "SubjectCreate",
    "SubjectUpdate",
    "SubjectAssignFaculty",
    "SubjectResponse",
    "AttendanceCreate",
    "AttendanceBulkCreate",
    "AttendanceUpdate",
    "AttendanceResponse",
    "StudentAttendanceOverview",
    "MarkCreate",
    "MarkBulkCreate",
    "MarkUpdate",
    "MarkResponse",
    "StudentMarksOverview",
    "AnnouncementCreate",
    "AnnouncementResponse",
    "AdminAnalyticsResponse",
    "RiskPredictRequest",
    "RiskPredictResponse",
    "StudentRiskResponse",
    "SettingsResponse",
    "SettingsUpdate",
]
