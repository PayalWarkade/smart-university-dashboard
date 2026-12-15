from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_roles
from app.database import get_db
from app.models.department import Department
from app.models.faculty import Faculty
from app.models.student import Student
from app.models.subject import Subject
from app.models.user import User
from app.schemas.department import (
    DepartmentCreate,
    DepartmentResponse,
    DepartmentUpdate,
)

router = APIRouter(prefix="/api/departments", tags=["Departments"])


@router.get("", response_model=list[DepartmentResponse])
def list_departments(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """List all academic departments."""
    return db.query(Department).order_by(Department.department_code.asc()).all()


@router.post("", response_model=DepartmentResponse, status_code=status.HTTP_201_CREATED)
def create_department(
    payload: DepartmentCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Create a new department (admin only)."""
    name = payload.department_name.strip()
    code = payload.department_code.strip().upper()

    exists = (
        db.query(Department)
        .filter(
            (Department.department_name == name)
            | (Department.department_code == code)
        )
        .first()
    )
    if exists:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Department with this name or code already exists.",
        )

    dept = Department(department_name=name, department_code=code)
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return dept


@router.put("/{department_id}", response_model=DepartmentResponse)
def update_department(
    department_id: int,
    payload: DepartmentUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Update a department (admin only)."""
    dept = db.query(Department).filter(Department.id == department_id).first()
    if not dept:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    if payload.department_name is not None:
        dept.department_name = payload.department_name.strip()
    if payload.department_code is not None:
        dept.department_code = payload.department_code.strip().upper()

    duplicate = (
        db.query(Department)
        .filter(
            Department.id != department_id,
            (Department.department_name == dept.department_name)
            | (Department.department_code == dept.department_code),
        )
        .first()
    )
    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Another department already uses this name or code.",
        )

    db.commit()
    db.refresh(dept)
    return dept


@router.delete("/{department_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_department(
    department_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Delete a department if it has no linked students, faculty, or subjects."""
    dept = db.query(Department).filter(Department.id == department_id).first()
    if not dept:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    in_use = (
        db.query(Student).filter(Student.department_id == department_id).first()
        or db.query(Faculty).filter(Faculty.department_id == department_id).first()
        or db.query(Subject).filter(Subject.department_id == department_id).first()
    )
    if in_use:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete department with linked students, faculty, or subjects.",
        )

    db.delete(dept)
    db.commit()
