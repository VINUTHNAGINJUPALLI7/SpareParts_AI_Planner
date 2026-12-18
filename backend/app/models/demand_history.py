from sqlalchemy import Column, Integer, Date, ForeignKey
from app.database.connection import Base


class DemandHistory(Base):

    __tablename__ = "demand_history"

    id = Column(Integer, primary_key=True, index=True)

    spare_part_id = Column(
        Integer,
        ForeignKey("spare_parts.id"),
        nullable=False
    )

    demand_date = Column(Date, nullable=False)

    quantity_used = Column(Integer, nullable=False)
