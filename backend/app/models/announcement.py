from datetime import datetime, timezone

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Announcement(Base):
    """University announcement targeted to all users or specific roles."""

    __tablename__ = "announcements"
    __table_args__ = (
        CheckConstraint(
            "target_role IN ('all', 'admin', 'faculty', 'student')",
            name="ck_announcements_target_role",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    created_by: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    target_role: Mapped[str] = mapped_column(
        String(20),
        default="all",
        index=True,
        nullable=False,
    )
    category: Mapped[str] = mapped_column(String(40), default="General", nullable=False)
    priority: Mapped[str] = mapped_column(String(20), default="Normal", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        index=True,
        nullable=False,
    )

    author = relationship("User", back_populates="announcements")
