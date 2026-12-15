from pydantic import BaseModel, ConfigDict, EmailStr, Field


class StudentCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr | None = None
    password: str | None = Field(default=None, min_length=6, max_length=128)
    enrollment_number: str = Field(min_length=2, max_length=40)
    department_id: int
    semester: int = Field(default=1, ge=1, le=12)
    section: str = Field(default="A", min_length=1, max_length=10)
    cgpa: float = Field(default=0.0, ge=0.0, le=10.0)
    phone: str | None = Field(default=None, max_length=30)
    address: str | None = Field(default=None, max_length=500)


class StudentUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    email: EmailStr | None = None
    enrollment_number: str | None = Field(default=None, min_length=2, max_length=40)
    department_id: int | None = None
    semester: int | None = Field(default=None, ge=1, le=12)
    section: str | None = Field(default=None, min_length=1, max_length=10)
    cgpa: float | None = Field(default=None, ge=0.0, le=10.0)
    phone: str | None = Field(default=None, max_length=30)
    address: str | None = Field(default=None, max_length=500)


class StudentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int | None = None
    full_name: str
    email: str | None = None
    enrollment_number: str
    department_id: int
    department_code: str
    department_name: str
    semester: int
    section: str
    cgpa: float
    phone: str | None = None
    address: str | None = None
    attendance_percentage: float
    risk_level: str
    risk_score: float
