from datetime import datetime, timezone

from sqlalchemy import CheckConstraint, DateTime, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class StudentRisk(Base):
    """Calculated academic risk assessment stored per student."""

    __tablename__ = "student_risk"
    __table_args__ = (
        CheckConstraint(
            "risk_level IN ('Low', 'Medium', 'High')",
            name="ck_student_risk_level",
        ),
        CheckConstraint(
            "risk_score >= 0 AND risk_score <= 100",
            name="ck_student_risk_score",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    student_id: Mapped[int] = mapped_column(
        ForeignKey("students.id", ondelete="CASCADE"),
        unique=True,
        index=True,
        nullable=False,
    )
    risk_level: Mapped[str] = mapped_column(String(20), index=True, nullable=False)
    risk_score: Mapped[float] = mapped_column(Float, nullable=False)
    recommendations: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    student = relationship("Student", back_populates="risk_profile")
