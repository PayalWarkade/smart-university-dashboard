from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_roles
from app.database import get_db
from app.models.announcement import Announcement
from app.models.user import User
from app.schemas.announcement import AnnouncementCreate, AnnouncementResponse

router = APIRouter(prefix="/api/announcements", tags=["Announcements"])


def _serialize_announcement(item: Announcement) -> AnnouncementResponse:
    return AnnouncementResponse(
        id=item.id,
        title=item.title,
        description=item.description,
        created_by=item.created_by,
        author_name=item.author.full_name if item.author else "Administration",
        target_role=item.target_role,
        category=item.category,
        priority=item.priority,
        created_at=item.created_at,
    )


@router.get("", response_model=list[AnnouncementResponse])
def list_announcements(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List announcements visible to the authenticated user's role."""
    query = db.query(Announcement)
    if current_user.role != "admin":
        query = query.filter(Announcement.target_role.in_(["all", current_user.role]))

    items = query.order_by(Announcement.created_at.desc(), Announcement.id.desc()).all()
    return [_serialize_announcement(item) for item in items]


@router.post("", response_model=AnnouncementResponse, status_code=status.HTTP_201_CREATED)
def create_announcement(
    payload: AnnouncementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    """Create a university announcement (admin only)."""
    item = Announcement(
        title=payload.title.strip(),
        description=payload.description.strip(),
        created_by=current_user.id,
        target_role=payload.target_role,
        category=payload.category.strip(),
        priority=payload.priority,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _serialize_announcement(item)


@router.delete("/{announcement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_announcement(
    announcement_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Delete an announcement (admin only)."""
    item = db.query(Announcement).filter(Announcement.id == announcement_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Announcement not found.",
        )

    db.delete(item)
    db.commit()
