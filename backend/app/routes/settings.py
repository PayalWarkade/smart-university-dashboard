from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.database import get_db
from app.models.user import User
from app.schemas.setting import SettingsResponse, SettingsUpdate
from app.services.seed_service import ensure_default_settings

router = APIRouter(prefix="/api/settings", tags=["Settings"])


@router.get("", response_model=SettingsResponse)
def get_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    """Return university and admin profile settings (admin only)."""
    record = ensure_default_settings(db)
    return SettingsResponse(
        full_name=current_user.full_name,
        email=current_user.email,
        university_name=record.university_name,
        attendance_threshold=record.attendance_threshold,
        attendance_alerts=record.attendance_alerts,
        risk_alerts=record.risk_alerts,
        email_notifications=record.email_notifications,
        updated_at=record.updated_at,
    )


@router.put("", response_model=SettingsResponse)
def update_settings(
    payload: SettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    """Update university and admin profile settings (admin only)."""
    record = ensure_default_settings(db)

    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()

    if payload.email is not None:
        normalized_email = payload.email.strip().lower()
        conflict = (
            db.query(User)
            .filter(User.email == normalized_email, User.id != current_user.id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already in use by another account.",
            )
        current_user.email = normalized_email

    if payload.university_name is not None:
        record.university_name = payload.university_name.strip()
    if payload.attendance_threshold is not None:
        record.attendance_threshold = payload.attendance_threshold
    if payload.attendance_alerts is not None:
        record.attendance_alerts = payload.attendance_alerts
    if payload.risk_alerts is not None:
        record.risk_alerts = payload.risk_alerts
    if payload.email_notifications is not None:
        record.email_notifications = payload.email_notifications

    db.commit()
    db.refresh(record)
    db.refresh(current_user)

    return SettingsResponse(
        full_name=current_user.full_name,
        email=current_user.email,
        university_name=record.university_name,
        attendance_threshold=record.attendance_threshold,
        attendance_alerts=record.attendance_alerts,
        risk_alerts=record.risk_alerts,
        email_notifications=record.email_notifications,
        updated_at=record.updated_at,
    )
