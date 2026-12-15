from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Subject(Base):
    """Academic subject belonging to a department and semester, optionally assigned to faculty."""

    __tablename__ = "subjects"
    __table_args__ = (
        CheckConstraint("semester >= 1 AND semester <= 12", name="ck_subjects_semester"),
        Index("ix_subjects_dept_semester", "department_id", "semester"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    subject_name: Mapped[str] = mapped_column(String(150), nullable=False)
    subject_code: Mapped[str] = mapped_column(
        String(30),
        unique=True,
        index=True,
        nullable=False,
    )
    department_id: Mapped[int] = mapped_column(
        ForeignKey("departments.id", ondelete="RESTRICT"),
        index=True,
        nullable=False,
    )
    semester: Mapped[int] = mapped_column(Integer, nullable=False)
    faculty_id: Mapped[int | None] = mapped_column(
        ForeignKey("faculty.id", ondelete="SET NULL"),
        index=True,
        nullable=True,
    )

    department = relationship("Department", back_populates="subjects")
    faculty = relationship("Faculty", back_populates="subjects")
    attendance_records = relationship(
        "Attendance",
        back_populates="subject",
        cascade="all, delete-orphan",
    )
    marks = relationship(
        "Mark",
        back_populates="subject",
        cascade="all, delete-orphan",
    )
