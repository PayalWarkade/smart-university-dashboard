from pydantic import BaseModel


class AttendanceTrendPoint(BaseModel):
    month: str
    attendance: float


class RiskDistributionPoint(BaseModel):
    name: str
    value: int
    color: str


class DepartmentMetricPoint(BaseModel):
    department: str
    cgpa: float
    attendance: float
    student_count: int


class AcademicDistributionPoint(BaseModel):
    name: str
    value: int


class AdminAnalyticsResponse(BaseModel):
    total_students: int
    total_faculty: int
    total_departments: int
    total_subjects: int
    average_attendance: float
    average_cgpa: float
    at_risk_students: int
    high_risk_students: int
    high_risk_percentage: float
    attendance_shortage_count: int
    attendance_trends: list[AttendanceTrendPoint]
    risk_distribution: list[RiskDistributionPoint]
    department_metrics: list[DepartmentMetricPoint]
    academic_distribution: list[AcademicDistributionPoint]
