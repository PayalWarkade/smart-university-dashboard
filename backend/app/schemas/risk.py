from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class RiskPredictRequest(BaseModel):
    attendance: float = Field(ge=0.0, le=100.0)
    cgpa: float = Field(ge=0.0, le=10.0)
    backlogs: int = Field(ge=0, le=50)
    study_hours: float | None = Field(default=None, ge=0.0, le=24.0)
    student_id: int | None = None


class RiskPredictResponse(BaseModel):
    risk_level: str
    risk_score: float
    recommendations: list[str]
    model_type: str = "rule_based_v1"
    saved_for_student_id: int | None = None


class StudentRiskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    enrollment_number: str
    student_name: str
    department_code: str
    attendance_percentage: float
    cgpa: float
    backlogs: int
    total_classes: int
    attended_classes: int
    average_marks: float
    risk_level: str
    risk_score: float
    recommendations: list[str]
    updated_at: datetime
