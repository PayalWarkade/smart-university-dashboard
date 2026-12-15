from pydantic import BaseModel, ConfigDict, Field


class SubjectCreate(BaseModel):
    subject_name: str = Field(min_length=2, max_length=150)
    subject_code: str = Field(min_length=2, max_length=30)
    department_id: int
    semester: int = Field(ge=1, le=12)
    faculty_id: int | None = None


class SubjectUpdate(BaseModel):
    subject_name: str | None = Field(default=None, min_length=2, max_length=150)
    subject_code: str | None = Field(default=None, min_length=2, max_length=30)
    department_id: int | None = None
    semester: int | None = Field(default=None, ge=1, le=12)
    faculty_id: int | None = None


class SubjectAssignFaculty(BaseModel):
    faculty_id: int | None = None


class SubjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    subject_name: str
    subject_code: str
    department_id: int
    department_code: str
    department_name: str
    semester: int
    faculty_id: int | None = None
    faculty_name: str | None = None
    enrolled_students_count: int = 0
    average_attendance: float = 0.0
