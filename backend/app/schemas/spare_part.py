
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional


class SparePartCreate(BaseModel):

    part_name: str = Field(..., min_length=2, max_length=100)

    category: str

    quantity: int = Field(..., ge=0)

    minimum_stock: int = Field(default=5, ge=0)

    unit_price: float = Field(..., gt=0)

    supplier: Optional[str] = None


class SparePartResponse(BaseModel):

    id: int
    part_name: str
    category: str
    quantity: int
    minimum_stock: int
    unit_price: float
    supplier: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
