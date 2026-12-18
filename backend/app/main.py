from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.models.maintenance import Maintenance
from app.database.connection import engine, Base

from app.models.spare_part import SparePart
from app.models.demand_history import DemandHistory

from app.routers.spare_part_router import router as spare_part_router
from app.routers.demand_router import router as demand_router
from app.routers.chat_router import router as chat_router
from app.routers.maintenance_router import router as maintenance_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SpareSense API",
    description="AI-Based Spare Parts Demand and Maintenance Prioritization Planner",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(spare_part_router)
app.include_router(demand_router)
app.include_router(chat_router)
app.include_router(maintenance_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to SpareSense API",
        "status": "Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "SpareSense"
    }