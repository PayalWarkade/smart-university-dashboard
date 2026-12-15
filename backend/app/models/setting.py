from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Float, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class UniversitySettings(Base):
    """System-wide university configuration preferences."""

    __tablename__ = "university_settings"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    university_name: Mapped[str] = mapped_column(
        String(150),
        default="Smart University",
        nullable=False,
    )
    attendance_threshold: Mapped[float] = mapped_column(Float, default=75.0, nullable=False)
    attendance_alerts: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    risk_alerts: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    email_notifications: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
