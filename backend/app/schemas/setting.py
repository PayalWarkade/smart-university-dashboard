from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class SettingsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    full_name: str
    email: str
    university_name: str
    attendance_threshold: float
    attendance_alerts: bool
    risk_alerts: bool
    email_notifications: bool
    updated_at: datetime


class SettingsUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    email: EmailStr | None = None
    university_name: str | None = Field(default=None, min_length=2, max_length=150)
    attendance_threshold: float | None = Field(default=None, ge=0.0, le=100.0)
    attendance_alerts: bool | None = None
    risk_alerts: bool | None = None
    email_notifications: bool | None = None
