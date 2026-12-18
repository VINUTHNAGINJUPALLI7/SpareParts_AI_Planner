
from sqlalchemy import Column, Integer, String, Float
from app.database.connection import Base


class SparePart(Base):

    __tablename__ = "spare_parts"

    id = Column(Integer, primary_key=True, index=True)
    part_name = Column(String(100), nullable=False)
    category = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    minimum_stock = Column(Integer, nullable=False, default=5)
    unit_price = Column(Float, nullable=False)
    supplier = Column(String(100), nullable=True)
