from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class AnnouncementCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    description: str = Field(min_length=2, max_length=2000)
    target_role: Literal["all", "admin", "faculty", "student"] = "all"
    category: str = Field(default="General", min_length=2, max_length=40)
    priority: Literal["Normal", "Important", "High"] = "Normal"


class AnnouncementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    created_by: int | None = None
    author_name: str | None = None
    target_role: str
    category: str
    priority: str
    created_at: datetime
