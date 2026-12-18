
import { useEffect, useState } from "react";
import { getSpareParts } from "../services/api";
import {
  ShoppingCart,
  AlertTriangle,
  CheckCircle2,
  Package,
  RefreshCw,
} from "lucide-react";

function ReorderPlanner() {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadParts = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getSpareParts();
      setParts(data);
    } catch (err) {
      setError("Unable to load inventory data. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParts();
  }, []);

  const reorderItems = parts.map((part) => {
    const shortage = Math.max(
      0,
      part.minimum_stock - part.quantity
    );

    const suggestedQuantity = Math.max(
      0,
      part.minimum_stock * 2 - part.quantity
    );

    return {
      ...part,
      shortage,
      suggestedQuantity,
      estimatedCost: suggestedQuantity * part.unit_price,
    };
  });

  const urgentItems = reorderItems.filter(
    (part) => part.quantity <= part.minimum_stock
  );

  const totalCost = urgentItems.reduce(
    (sum, part) => sum + part.estimatedCost,
    0
  );

  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <h2>Reorder Planner</h2>
          <p>Manage stock shortages and suggested purchase quantities.</p>
        </div>

        <button className="back-button" onClick={loadParts}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="inventory-stats">
        <div className="inventory-stat-card">
          <AlertTriangle size={22} color="#dc8b28" />
          <div>
            <span>Parts Requiring Reorder</span>
            <h3>{urgentItems.length}</h3>
          </div>
        </div>

        <div className="inventory-stat-card">
          <Package size={22} color="#2563eb" />
          <div>
            <span>Total Inventory Parts</span>
            <h3>{parts.length}</h3>
          </div>
        </div>

        <div className="inventory-stat-card">
          <ShoppingCart size={22} color="#7c3aed" />
          <div>
            <span>Estimated Reorder Cost</span>
            <h3>₹{totalCost.toLocaleString("en-IN", {
              maximumFractionDigits: 2
            })}</h3>
          </div>
        </div>
      </div>

      <div className="panel inventory-table-panel">
        <div className="panel-header">
          <div>
            <h3>Recommended Reorders</h3>
            <p>Suggested quantities based on minimum stock levels</p>
          </div>
        </div>

        {loading ? (
          <p>Loading inventory...</p>
        ) : error ? (
          <p className="forecast-error">{error}</p>
        ) : urgentItems.length === 0 ? (
          <div className="empty-state">
            <CheckCircle2 size={35} />
            <h3>All stock levels are healthy!</h3>
            <p>No spare parts currently require reordering.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Spare Part</th>
                  <th>Current Stock</th>
                  <th>Minimum Stock</th>
                  <th>Shortage</th>
                  <th>Suggested Order</th>
                  <th>Estimated Cost</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {urgentItems.map((part) => (
                  <tr key={part.id}>
                    <td><strong>{part.part_name}</strong></td>
                    <td>{part.quantity}</td>
                    <td>{part.minimum_stock}</td>
                    <td>{part.shortage}</td>
                    <td><strong>{part.suggestedQuantity}</strong></td>
                    <td>₹{part.estimatedCost.toLocaleString("en-IN")}</td>
                    <td>
                      <span className="stock-badge critical">
                        Reorder Required
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReorderPlanner;
