
import numpy as np
from sklearn.linear_model import LinearRegression


def predict_demand(demand_records):

    if len(demand_records) < 2:
        raise ValueError(
            "At least 2 demand records are required for forecasting."
        )

    # Sort records by date
    records = sorted(
        demand_records,
        key=lambda record: record.demand_date
    )

    start_date = records[0].demand_date

    # Input: number of days from first record
    X = np.array([
        [(record.demand_date - start_date).days]
        for record in records
    ])

    # Output: actual quantity used
    y = np.array([
        record.quantity_used
        for record in records
    ])

    # Train Linear Regression model
    model = LinearRegression()
    model.fit(X, y)

    # Predict next 30 days
    last_day = X[-1][0]

    future_days = np.arange(
        last_day + 1,
        last_day + 31
    ).reshape(-1, 1)

    predictions = model.predict(future_days)

    # Demand cannot be negative
    predictions = np.maximum(predictions, 0)

    daily_demand = float(np.mean(predictions))
    monthly_demand = float(np.sum(predictions))

    recommended_stock = int(
        np.ceil(monthly_demand * 1.2)
    )

    return {
        "predicted_daily_demand": round(daily_demand, 2),
        "predicted_monthly_demand": round(monthly_demand, 2),
        "recommended_stock": recommended_stock
    }
