
import os

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from google import genai

from app.database.connection import get_db

from app.models.spare_part import SparePart
from app.models.demand_history import DemandHistory
from app.models.maintenance import Maintenance

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.forecast_service import predict_demand


# Load environment variables
load_dotenv()

router = APIRouter(
    prefix="/ai",
    tags=["AI Assistant"]
)

# Initialize Gemini
api_key = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=api_key) if api_key else None


@router.post("/chat", response_model=ChatResponse)
def chat_with_ai(
    request: ChatRequest,
    db: Session = Depends(get_db)
):

    if client is None:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is not configured."
        )

    try:

        # --------------------------------
        # 1. FETCH SPARE PARTS INVENTORY
        # --------------------------------

        spare_parts = db.query(SparePart).all()

        inventory_context = []

        for part in spare_parts:

            inventory_context.append(
                f"""
Part ID: {part.id}
Part Name: {part.part_name}
Category: {part.category}
Available Quantity: {part.quantity}
Minimum Stock: {part.minimum_stock}
Unit Price: {part.unit_price}
Supplier: {part.supplier}
Stock Status: {
    "LOW STOCK"
    if part.quantity <= part.minimum_stock
    else "NORMAL STOCK"
}
"""
            )

        # --------------------------------
        # 2. FETCH DEMAND HISTORY
        # --------------------------------

        demand_context = []

        for part in spare_parts:

            records = (
                db.query(DemandHistory)
                .filter(
                    DemandHistory.spare_part_id == part.id
                )
                .order_by(
                    DemandHistory.demand_date.asc()
                )
                .all()
            )

            if records:

                history = ", ".join(
                    [
                        f"{record.demand_date}: "
                        f"{record.quantity_used} units"
                        for record in records
                    ]
                )

                demand_context.append(
                    f"""
Part: {part.part_name}
Demand History: {history}
"""
                )

                # --------------------------------
                # 3. GENERATE ML FORECAST
                # --------------------------------

                try:

                    forecast = predict_demand(records)

                    demand_context.append(
                        f"""
Forecast for: {part.part_name}

Predicted Daily Demand:
{forecast['predicted_daily_demand']} units

Predicted Monthly Demand:
{forecast['predicted_monthly_demand']} units

Recommended Stock:
{forecast['recommended_stock']} units
"""
                    )

                except ValueError as error:

                    demand_context.append(
                        f"""
Forecast unavailable for {part.part_name}.
Reason: {error}
"""
                    )

            else:

                demand_context.append(
                    f"No demand history available for {part.part_name}."
                )

        # --------------------------------
        # 4. FETCH MAINTENANCE TASKS
        # --------------------------------

        maintenance_tasks = (
            db.query(Maintenance)
            .order_by(Maintenance.created_at.desc())
            .all()
        )

        maintenance_context = []

        for task in maintenance_tasks:

            maintenance_context.append(
                f"""
Task ID: {task.id}
Machine Name: {task.machine_name}
Issue: {task.issue}
Priority: {task.priority}
Status: {task.status}
Created At: {task.created_at}
"""
            )

        # --------------------------------
        # 5. BUILD GEMINI PROMPT
        # --------------------------------

        prompt = f"""
You are SpareSense AI, an intelligent AI assistant
for manufacturing industries.

You can answer general questions on any topic.

You are an expert in:

- Spare Parts Inventory Management
- Demand Forecasting
- Machine Learning
- Reorder Planning
- Predictive Maintenance
- Manufacturing Operations
- Inventory Cost Optimization
- Industrial Equipment Management

====================================
CURRENT INVENTORY DATA
====================================

{chr(10).join(inventory_context) or "No inventory records available."}

====================================
DEMAND HISTORY AND ML FORECAST
====================================

{chr(10).join(demand_context) or "No demand records available."}

====================================
MAINTENANCE TASKS
====================================

{chr(10).join(maintenance_context) or "No maintenance tasks available."}

====================================
USER QUESTION
====================================

{request.message}

====================================
INSTRUCTIONS
====================================

1. Understand the user's question before answering.

2. Answer general knowledge questions normally.

3. Use actual PostgreSQL inventory data when relevant.

4. Identify spare parts whose quantity is at or below
   their minimum stock level.

5. Use actual demand history and ML forecast results
   when answering forecasting questions.

6. Explain predicted daily and monthly demand clearly.

7. Use actual maintenance tasks to identify machines
   requiring attention.

8. Prioritize pending high-priority maintenance tasks.

9. Suggest preventive maintenance actions when useful.

10. Never invent inventory quantities, prices,
    suppliers, demand records, or maintenance tasks.

11. Clearly mention when information is unavailable.

12. Provide calculations and reasoning when useful.

13. Use simple, clear and professional language.

14. Format longer answers with headings and bullet points.

15. Do not claim that you have changed database records
    or completed an action unless it was actually done.

Generate a helpful answer to the user's question.
"""

        # --------------------------------
        # 6. GENERATE AI RESPONSE
        # --------------------------------

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:

            raise HTTPException(
                status_code=502,
                detail="Gemini did not return a response."
            )

        return ChatResponse(
            reply=response.text
        )

    except HTTPException:
        raise

    except Exception as e:

        print("SPARESENSE AI ERROR:", repr(e))

        raise HTTPException(
            status_code=502,
            detail="Unable to generate an AI response. Please try again."
        )
