from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class MarkCreate(BaseModel):
    student_id: int
    subject_id: int
    exam_type: str = Field(min_length=2, max_length=60)
    total_marks: float = Field(gt=0)
    obtained_marks: float = Field(ge=0)

    @model_validator(mode="after")
    def validate_marks(self) -> "MarkCreate":
        if self.obtained_marks > self.total_marks:
            raise ValueError("obtained_marks cannot exceed total_marks.")
        return self


class MarkBulkEntry(BaseModel):
    student_id: int
    obtained_marks: float = Field(ge=0)


class MarkBulkCreate(BaseModel):
    subject_id: int
    exam_type: str = Field(min_length=2, max_length=60)
    total_marks: float = Field(gt=0)
    entries: list[MarkBulkEntry] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_entries(self) -> "MarkBulkCreate":
        for entry in self.entries:
            if entry.obtained_marks > self.total_marks:
                raise ValueError(
                    f"obtained_marks ({entry.obtained_marks}) cannot exceed total_marks ({self.total_marks})."
                )
        return self


class MarkUpdate(BaseModel):
    total_marks: float | None = Field(default=None, gt=0)
    obtained_marks: float | None = Field(default=None, ge=0)
    exam_type: str | None = Field(default=None, min_length=2, max_length=60)


class MarkResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    student_name: str
    enrollment_number: str
    subject_id: int
    subject_name: str
    subject_code: str
    exam_type: str
    total_marks: float
    obtained_marks: float
    percentage: float
    grade: str
    status: str
    created_at: datetime


class StudentMarksOverview(BaseModel):
    cgpa: float
    average_percentage: float
    subjects_count: int
    active_backlogs: int
    records: list[MarkResponse]
