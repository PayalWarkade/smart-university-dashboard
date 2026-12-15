from pydantic import BaseModel, ConfigDict, Field


class DepartmentBase(BaseModel):
    department_name: str = Field(min_length=2, max_length=120)
    department_code: str = Field(min_length=1, max_length=20)


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentUpdate(BaseModel):
    department_name: str | None = Field(default=None, min_length=2, max_length=120)
    department_code: str | None = Field(default=None, min_length=1, max_length=20)


class DepartmentResponse(DepartmentBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
