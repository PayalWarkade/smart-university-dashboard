from sqlalchemy import CheckConstraint, Float, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Student(Base):
    """Student academic profile linked to a department and optional user account."""

    __tablename__ = "students"
    __table_args__ = (
        CheckConstraint("semester >= 1 AND semester <= 12", name="ck_students_semester"),
        CheckConstraint("cgpa >= 0.0 AND cgpa <= 10.0", name="ck_students_cgpa"),
        Index("ix_students_dept_semester", "department_id", "semester"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        unique=True,
        nullable=True,
    )
    full_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    enrollment_number: Mapped[str] = mapped_column(
        String(40),
        unique=True,
        index=True,
        nullable=False,
    )
    department_id: Mapped[int] = mapped_column(
        ForeignKey("departments.id", ondelete="RESTRICT"),
        index=True,
        nullable=False,
    )
    semester: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    section: Mapped[str] = mapped_column(String(10), default="A", nullable=False)
    cgpa: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    phone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True)

    user = relationship("User", back_populates="student_profile")
    department = relationship("Department", back_populates="students")
    attendance_records = relationship(
        "Attendance",
        back_populates="student",
        cascade="all, delete-orphan",
    )
    marks = relationship(
        "Mark",
        back_populates="student",
        cascade="all, delete-orphan",
    )
    risk_profile = relationship(
        "StudentRisk",
        back_populates="student",
        uselist=False,
        cascade="all, delete-orphan",
    )

    @property
    def display_name(self) -> str:
        """Return the student's display name from linked user or fallback field."""
        if self.user and self.user.full_name:
            return self.user.full_name
        return self.full_name or self.enrollment_number
