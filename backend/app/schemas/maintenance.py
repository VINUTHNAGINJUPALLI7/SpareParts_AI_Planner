from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime


class MaintenanceCreate(BaseModel):
    machine_name: str = Field(..., min_length=2, max_length=100)
    issue: str = Field(..., min_length=3, max_length=255)
    priority: str
    status: Optional[str] = "Pending"


class MaintenanceResponse(BaseModel):
    id: int
    machine_name: str
    issue: str
    priority: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MaintenanceUpdate(BaseModel):
    status: str