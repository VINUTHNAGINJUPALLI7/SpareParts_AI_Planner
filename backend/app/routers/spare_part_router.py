
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.spare_part import SparePart
from app.schemas.spare_part import SparePartCreate, SparePartResponse


router = APIRouter(
    prefix="/spare-parts",
    tags=["Spare Parts Inventory"]
)


# 1. Add a new spare part
@router.post("/", response_model=SparePartResponse)
def create_spare_part(
    part: SparePartCreate,
    db: Session = Depends(get_db)
):
    new_part = SparePart(**part.model_dump())

    db.add(new_part)
    db.commit()
    db.refresh(new_part)

    return new_part


# 2. Get all spare parts
@router.get("/", response_model=list[SparePartResponse])
def get_all_spare_parts(db: Session = Depends(get_db)):

    return db.query(SparePart).all()


# 3. Get spare part by ID
@router.get("/{part_id}", response_model=SparePartResponse)
def get_spare_part(
    part_id: int,
    db: Session = Depends(get_db)
):
    part = db.query(SparePart).filter(
        SparePart.id == part_id
    ).first()

    if part is None:
        raise HTTPException(
            status_code=404,
            detail="Spare part not found"
        )

    return part


# 4. Update spare part
@router.put("/{part_id}", response_model=SparePartResponse)
def update_spare_part(
    part_id: int,
    updated_data: SparePartCreate,
    db: Session = Depends(get_db)
):
    part = db.query(SparePart).filter(
        SparePart.id == part_id
    ).first()

    if part is None:
        raise HTTPException(
            status_code=404,
            detail="Spare part not found"
        )

    for key, value in updated_data.model_dump().items():
        setattr(part, key, value)

    db.commit()
    db.refresh(part)

    return part


# 5. Delete spare part
@router.delete("/{part_id}")
def delete_spare_part(
    part_id: int,
    db: Session = Depends(get_db)
):
    part = db.query(SparePart).filter(
        SparePart.id == part_id
    ).first()

    if part is None:
        raise HTTPException(
            status_code=404,
            detail="Spare part not found"
        )

    db.delete(part)
    db.commit()

    return {
        "message": "Spare part deleted successfully"
    }
