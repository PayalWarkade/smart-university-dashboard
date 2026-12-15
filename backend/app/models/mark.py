from datetime import datetime, timezone

from sqlalchemy import CheckConstraint, DateTime, Float, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Mark(Base):
    """Examination or assessment marks for a student in a subject."""

    __tablename__ = "marks"
    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "subject_id",
            "exam_type",
            name="uq_marks_student_subject_exam",
        ),
        CheckConstraint("total_marks > 0", name="ck_marks_total_positive"),
        CheckConstraint(
            "obtained_marks >= 0 AND obtained_marks <= total_marks",
            name="ck_marks_obtained_range",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    student_id: Mapped[int] = mapped_column(
        ForeignKey("students.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    subject_id: Mapped[int] = mapped_column(
        ForeignKey("subjects.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    exam_type: Mapped[str] = mapped_column(String(60), nullable=False)
    total_marks: Mapped[float] = mapped_column(Float, nullable=False)
    obtained_marks: Mapped[float] = mapped_column(Float, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    student = relationship("Student", back_populates="marks")
    subject = relationship("Subject", back_populates="marks")
