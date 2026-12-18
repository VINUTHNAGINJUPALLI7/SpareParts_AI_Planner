from pydantic import BaseModel, Field
from datetime import date


class DemandHistoryCreate(BaseModel):

    spare_part_id: int = Field(..., gt=0)

    demand_date: date

    quantity_used: int = Field(..., ge=0)


class DemandHistoryResponse(BaseModel):

    id: int

    spare_part_id: int

    demand_date: date

    quantity_used: int

    class Config:
        from_attributes = True


class DemandForecastResponse(BaseModel):

    spare_part_id: int

    part_name: str

    predicted_daily_demand: float

    predicted_monthly_demand: float

    recommended_stock: int