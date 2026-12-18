from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.maintenance import Maintenance
from app.schemas.maintenance import (
    MaintenanceCreate,
    MaintenanceResponse,
    MaintenanceUpdate
)

router = APIRouter(
    prefix="/maintenance",
    tags=["Maintenance"]
)

@router.post("/", response_model=MaintenanceResponse)
def create_task(
    task: MaintenanceCreate,
    db: Session = Depends(get_db)
):
    if task.priority not in ["High", "Medium", "Low"]:
        raise HTTPException(
            status_code=400,
            detail="Priority must be High, Medium, or Low."
        )

    new_task = Maintenance(**task.model_dump())

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task

@router.get("/", response_model=list[MaintenanceResponse])
def get_tasks(db: Session = Depends(get_db)):
    return db.query(Maintenance).order_by(
        Maintenance.created_at.desc()
    ).all()

@router.put("/{task_id}", response_model=MaintenanceResponse)
def update_task(
    task_id: int,
    update: MaintenanceUpdate,
    db: Session = Depends(get_db)
):
    task = db.query(Maintenance).filter(
        Maintenance.id == task_id
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Maintenance task not found."
        )

    if update.status not in ["Pending", "In Progress", "Completed"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid maintenance status."
        )

    task.status = update.status
    db.commit()
    db.refresh(task)

    return task

@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db)
):
    task = db.query(Maintenance).filter(
        Maintenance.id == task_id
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Maintenance task not found."
        )

    db.delete(task)
    db.commit()

    return {"message": "Maintenance task deleted successfully."}