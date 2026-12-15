from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class FacultyCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(default="Faculty@123", min_length=6, max_length=128)
    employee_id: str = Field(min_length=2, max_length=40)
    department_id: int
    designation: str = Field(min_length=2, max_length=100)
    phone: str | None = Field(default=None, max_length=30)
    status: Literal["Active", "On Leave"] = "Active"


class FacultyUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    email: EmailStr | None = None
    employee_id: str | None = Field(default=None, min_length=2, max_length=40)
    department_id: int | None = None
    designation: str | None = Field(default=None, min_length=2, max_length=100)
    phone: str | None = Field(default=None, max_length=30)
    status: Literal["Active", "On Leave"] | None = None


class FacultyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    full_name: str
    email: str
    employee_id: str
    department_id: int
    department_code: str
    department_name: str
    designation: str
    phone: str | None = None
    status: str
    assigned_subjects_count: int = 0
