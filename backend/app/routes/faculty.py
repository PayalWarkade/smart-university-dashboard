from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user, hash_password, require_roles
from app.database import get_db
from app.models.department import Department
from app.models.faculty import Faculty
from app.models.user import User
from app.routes.helpers import get_current_faculty, serialize_faculty
from app.schemas.faculty import FacultyCreate, FacultyResponse, FacultyUpdate

router = APIRouter(prefix="/api/faculty", tags=["Faculty"])


@router.get("/me", response_model=FacultyResponse)
def get_my_faculty_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("faculty")),
):
    """Return the authenticated faculty member's profile."""
    faculty = get_current_faculty(db, current_user)
    return serialize_faculty(db, faculty)


@router.get("", response_model=list[FacultyResponse])
def list_faculty(
    search: str | None = Query(default=None),
    department_id: int | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """List all faculty members (admin only)."""
    faculty_list = db.query(Faculty).order_by(Faculty.employee_id.asc()).all()
    results = [serialize_faculty(db, fac) for fac in faculty_list]

    if search:
        q = search.strip().lower()
        results = [
            f
            for f in results
            if q in f.full_name.lower()
            or q in f.employee_id.lower()
            or q in f.email.lower()
        ]
    if department_id is not None:
        results = [f for f in results if f.department_id == department_id]
    if status_filter and status_filter.lower() != "all":
        results = [f for f in results if f.status.lower() == status_filter.lower()]

    return results


@router.get("/{faculty_id}", response_model=FacultyResponse)
def get_faculty(
    faculty_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single faculty member (admin or the faculty member themselves)."""
    faculty = db.query(Faculty).filter(Faculty.id == faculty_id).first()
    if not faculty:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Faculty member not found.",
        )

    if current_user.role == "faculty":
        own = get_current_faculty(db, current_user)
        if own.id != faculty.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied.",
            )
    elif current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied.",
        )

    return serialize_faculty(db, faculty)


@router.post("", response_model=FacultyResponse, status_code=status.HTTP_201_CREATED)
def create_faculty(
    payload: FacultyCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Create a new faculty account and profile (admin only)."""
    if not db.query(Department).filter(Department.id == payload.department_id).first():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    normalized_email = payload.email.strip().lower()
    if db.query(User).filter(User.email == normalized_email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already exists.",
        )

    emp_id = payload.employee_id.strip().upper()
    if db.query(Faculty).filter(Faculty.employee_id == emp_id).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Employee ID already exists.",
        )

    user = User(
        full_name=payload.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
        role="faculty",
        is_active=True,
    )
    db.add(user)
    db.flush()

    faculty = Faculty(
        user_id=user.id,
        employee_id=emp_id,
        department_id=payload.department_id,
        designation=payload.designation.strip(),
        phone=payload.phone,
        status=payload.status,
    )
    db.add(faculty)
    db.commit()
    db.refresh(faculty)
    return serialize_faculty(db, faculty)


@router.put("/{faculty_id}", response_model=FacultyResponse)
def update_faculty(
    faculty_id: int,
    payload: FacultyUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Update a faculty member's profile (admin only)."""
    faculty = db.query(Faculty).filter(Faculty.id == faculty_id).first()
    if not faculty:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Faculty member not found.",
        )

    if payload.department_id is not None:
        if not db.query(Department).filter(Department.id == payload.department_id).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Department not found.",
            )
        faculty.department_id = payload.department_id

    if payload.employee_id is not None:
        emp_id = payload.employee_id.strip().upper()
        conflict = (
            db.query(Faculty)
            .filter(Faculty.employee_id == emp_id, Faculty.id != faculty_id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Employee ID already exists.",
            )
        faculty.employee_id = emp_id

    if payload.full_name is not None:
        faculty.user.full_name = payload.full_name.strip()

    if payload.email is not None:
        normalized_email = payload.email.strip().lower()
        conflict = (
            db.query(User)
            .filter(User.email == normalized_email, User.id != faculty.user.id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already exists.",
            )
        faculty.user.email = normalized_email

    if payload.designation is not None:
        faculty.designation = payload.designation.strip()
    if payload.phone is not None:
        faculty.phone = payload.phone
    if payload.status is not None:
        faculty.status = payload.status

    db.commit()
    db.refresh(faculty)
    return serialize_faculty(db, faculty)


@router.delete("/{faculty_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_faculty(
    faculty_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Delete a faculty member and linked user account (admin only)."""
    faculty = db.query(Faculty).filter(Faculty.id == faculty_id).first()
    if not faculty:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Faculty member not found.",
        )

    user = faculty.user
    db.delete(faculty)
    if user:
        db.delete(user)
    db.commit()
