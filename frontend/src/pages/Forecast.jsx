import { useEffect, useState } from "react";
import { getSpareParts, getDemandForecast } from "../services/api";

function Forecast() {
  const [parts, setParts] = useState([]);
  const [selectedPart, setSelectedPart] = useState("");
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadParts();
  }, []);

  const loadParts = async () => {
    try {
      const data = await getSpareParts();
      setParts(data);
      if (data.length > 0) {
        setSelectedPart(String(data[0].id));
      }
    } catch {
      setError("Unable to load spare parts.");
    }
  };

  const generateForecast = async () => {
    if (!selectedPart) {
      setError("Please select a spare part.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setForecast(null);

      const data = await getDemandForecast(selectedPart);
      setForecast(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to generate forecast. Check demand history."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <h1>Demand Forecast</h1>
          <p>AI-powered spare parts demand prediction</p>
        </div>
      </div>

      <div className="inventory-table-panel">
        <h3>Generate Demand Prediction</h3>

        <div className="inventory-toolbar">
          <select
            value={selectedPart}
            onChange={(e) => setSelectedPart(e.target.value)}
          >
            <option value="">Select Spare Part</option>
            {parts.map((part) => (
              <option key={part.id} value={part.id}>
                {part.part_name}
              </option>
            ))}
          </select>

          <button
            onClick={generateForecast}
            disabled={loading || !selectedPart}
          >
            {loading ? "Predicting..." : "Generate Forecast"}
          </button>
        </div>

        {error && <p className="forecast-error">{error}</p>}

        {forecast && (
          <div className="inventory-stats">
            <div className="inventory-stat-card">
              <h4>Spare Part</h4>
              <h2>{forecast.part_name}</h2>
            </div>

            <div className="inventory-stat-card">
              <h4>Predicted Daily Demand</h4>
              <h2>{forecast.predicted_daily_demand}</h2>
            </div>

            <div className="inventory-stat-card">
              <h4>Predicted Monthly Demand</h4>
              <h2>{forecast.predicted_monthly_demand}</h2>
            </div>

            <div className="inventory-stat-card">
              <h4>Recommended Stock</h4>
              <h2>{forecast.recommended_stock}</h2>
            </div>
          </div>
        )}

        {!forecast && !loading && !error && (
          <p>Select a spare part and generate its demand forecast.</p>
        )}
      </div>
    </div>
  );
}

export default Forecast;
