from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class AttendanceRecordInput(BaseModel):
    student_id: int
    status: Literal["present", "absent", "late"]


class AttendanceBulkCreate(BaseModel):
    subject_id: int
    date: date
    records: list[AttendanceRecordInput] = Field(min_length=1)


class AttendanceCreate(BaseModel):
    student_id: int
    subject_id: int
    date: date
    status: Literal["present", "absent", "late"]


class AttendanceUpdate(BaseModel):
    status: Literal["present", "absent", "late"]


class AttendanceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    student_name: str
    enrollment_number: str
    subject_id: int
    subject_name: str
    faculty_id: int | None = None
    date: date
    status: str


class SubjectAttendanceSummary(BaseModel):
    subject_id: int
    subject_name: str
    subject_code: str
    total_classes: int
    attended_classes: int
    absent_classes: int
    late_classes: int
    percentage: float


class StudentAttendanceOverview(BaseModel):
    total_classes: int
    attended_classes: int
    absent_classes: int
    late_classes: int
    overall_percentage: float
    subjects: list[SubjectAttendanceSummary]
