from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.spare_part import SparePart
from app.models.demand_history import DemandHistory

from app.schemas.demand_history import (
    DemandHistoryCreate,
    DemandHistoryResponse,
    DemandForecastResponse
)

from app.services.forecast_service import predict_demand


router = APIRouter(
    prefix="/demand",
    tags=["Demand Forecasting"]
)


# 1. Add Demand History
@router.post("/history", response_model=DemandHistoryResponse)
def add_demand_history(
    history: DemandHistoryCreate,
    db: Session = Depends(get_db)
):
    spare_part = db.query(SparePart).filter(
        SparePart.id == history.spare_part_id
    ).first()

    if not spare_part:
        raise HTTPException(
            status_code=404,
            detail="Spare part not found"
        )

    new_record = DemandHistory(
        spare_part_id=history.spare_part_id,
        demand_date=history.demand_date,
        quantity_used=history.quantity_used
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record

@router.get("/history/{spare_part_id}")
def get_demand_history(
    spare_part_id: int,
    db: Session = Depends(get_db)
):
    records = db.query(DemandHistory).filter(
        DemandHistory.spare_part_id == spare_part_id
    ).order_by(DemandHistory.demand_date).all()

    if not records:
        raise HTTPException(
            status_code=404,
            detail="No demand history found"
        )

    return records

# 3. Generate Demand Forecast
@router.get(
    "/forecast/{spare_part_id}",
    response_model=DemandForecastResponse
)
def generate_forecast(
    spare_part_id: int,
    db: Session = Depends(get_db)
):
    spare_part = db.query(SparePart).filter(
        SparePart.id == spare_part_id
    ).first()

    if not spare_part:
        raise HTTPException(
            status_code=404,
            detail="Spare part not found"
        )

    records = db.query(DemandHistory).filter(
        DemandHistory.spare_part_id == spare_part_id
    ).order_by(DemandHistory.demand_date).all()

    if len(records) < 2:
        raise HTTPException(
            status_code=400,
            detail="At least 2 demand records are required."
        )

    try:
        prediction = predict_demand(records)
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    return {
        "spare_part_id": spare_part.id,
        "part_name": spare_part.part_name,
        **prediction
    }
