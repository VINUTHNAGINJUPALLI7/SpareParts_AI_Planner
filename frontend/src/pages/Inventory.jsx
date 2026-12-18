
import { useEffect, useMemo, useState } from "react";
import {
  Package,
  Boxes,
  AlertTriangle,
  XCircle,
  Search,
  Plus,
  Download,
  RefreshCw,
} from "lucide-react";

import { getSpareParts, addSparePart } from "../services/api";

function Inventory() {
  const [parts, setParts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    part_name: "",
    category: "",
    quantity: "",
    minimum_stock: "",
    unit_price: "",
    supplier: "",
  });

  // Fetch inventory from PostgreSQL through FastAPI
  const loadParts = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getSpareParts();
      setParts(data);
    } catch (err) {
      setError(err.message || "Unable to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParts();
  }, []);

  const getStatus = (part) => {
    if (part.quantity === 0) return "Out of Stock";
    if (part.quantity <= part.minimum_stock) return "Low Stock";
    return "In Stock";
  };

  const filteredParts = useMemo(() => {
    return parts.filter((part) => {
      const matchesSearch =
        part.part_name.toLowerCase().includes(search.toLowerCase()) ||
        String(part.id).includes(search);

      const matchesCategory =
        category === "All" || part.category === category;

      const matchesStatus =
        status === "All" || getStatus(part) === status;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [parts, search, category, status]);

  const lowStock = parts.filter(
    (part) => part.quantity > 0 && part.quantity <= part.minimum_stock
  ).length;

  const outOfStock = parts.filter(
    (part) => part.quantity === 0
  ).length;

  const inStock = parts.filter(
    (part) => part.quantity > part.minimum_stock
  ).length;

  const categories = [
    "All",
    ...new Set(parts.map((part) => part.category)),
  ];

  const handleInputChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleAddPart = async (event) => {
    event.preventDefault();

    try {
      await addSparePart({
        ...formData,
        quantity: Number(formData.quantity),
        minimum_stock: Number(formData.minimum_stock),
        unit_price: Number(formData.unit_price),
      });

      setFormData({
        part_name: "",
        category: "",
        quantity: "",
        minimum_stock: "",
        unit_price: "",
        supplier: "",
      });

      setShowForm(false);
      await loadParts();
      alert("Spare part added successfully!");
    } catch (err) {
      alert(err.message || "Unable to add spare part.");
    }
  };

  const exportCSV = () => {
    const headers = [
      "ID",
      "Part Name",
      "Category",
      "Quantity",
      "Minimum Stock",
      "Unit Price",
      "Supplier",
    ];

    const rows = filteredParts.map((part) => [
      part.id,
      part.part_name,
      part.category,
      part.quantity,
      part.minimum_stock,
      part.unit_price,
      part.supplier || "",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sparesense_inventory.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <span className="module-eyebrow">INVENTORY MANAGEMENT</span>
          <h1>Spare Parts Inventory</h1>
          <p>Monitor and manage your spare parts stock.</p>
        </div>

        <button
          className="primary-action"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} />
          Add Spare Part
        </button>
      </div>

      {error && (
        <div className="inventory-information">
          {error}
          <button onClick={loadParts}>Retry</button>
        </div>
      )}

      {showForm && (
        <form className="inventory-table-panel" onSubmit={handleAddPart}>
          <h3>Add New Spare Part</h3>

          <div className="inventory-toolbar">
            <input
              name="part_name"
              placeholder="Part name"
              value={formData.part_name}
              onChange={handleInputChange}
              required
            />

            <input
              name="category"
              placeholder="Category"
              value={formData.category}
              onChange={handleInputChange}
              required
            />

            <input
              name="quantity"
              type="number"
              min="0"
              placeholder="Quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              required
            />

            <input
              name="minimum_stock"
              type="number"
              min="0"
              placeholder="Minimum stock"
              value={formData.minimum_stock}
              onChange={handleInputChange}
              required
            />

            <input
              name="unit_price"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Unit price"
              value={formData.unit_price}
              onChange={handleInputChange}
              required
            />

            <input
              name="supplier"
              placeholder="Supplier"
              value={formData.supplier}
              onChange={handleInputChange}
            />
          </div>

          <button type="submit" className="primary-action">
            Save Spare Part
          </button>

          <button
            type="button"
            className="secondary-action"
            onClick={() => setShowForm(false)}
          >
            Cancel
          </button>
        </form>
      )}

      <div className="inventory-stats">
        <div className="inventory-stat-card">
          <Package size={24} />
          <h3>Total Parts</h3>
          <h2>{parts.length}</h2>
        </div>

        <div className="inventory-stat-card">
          <Boxes size={24} />
          <h3>In Stock</h3>
          <h2>{inStock}</h2>
        </div>

        <div className="inventory-stat-card">
          <AlertTriangle size={24} />
          <h3>Low Stock</h3>
          <h2>{lowStock}</h2>
        </div>

        <div className="inventory-stat-card">
          <XCircle size={24} />
          <h3>Out of Stock</h3>
          <h2>{outOfStock}</h2>
        </div>
      </div>

      <div className="inventory-table-panel">
        <div className="inventory-table-heading">
          <div>
            <h2>Inventory Overview</h2>
            <p>Live records from your PostgreSQL database</p>
          </div>

          <div>
            <button className="secondary-action" onClick={loadParts}>
              <RefreshCw size={16} /> Refresh
            </button>

            <button className="secondary-action" onClick={exportCSV}>
              <Download size={16} /> Export
            </button>
          </div>
        </div>

        <div className="inventory-toolbar">
          <div className="inventory-search">
            <Search size={18} />
            <input
              placeholder="Search spare parts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        {loading ? (
          <p>Loading inventory from database...</p>
        ) : (
          <div className="inventory-table-scroll">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Part Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Minimum Stock</th>
                  <th>Unit Price</th>
                  <th>Supplier</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredParts.map((part) => (
                  <tr key={part.id}>
                    <td>#{part.id}</td>
                    <td className="inventory-part-name">
                      {part.part_name}
                    </td>
                    <td>{part.category}</td>
                    <td>{part.quantity}</td>
                    <td>{part.minimum_stock}</td>
                    <td>₹{Number(part.unit_price).toLocaleString("en-IN")}</td>
                    <td>{part.supplier || "—"}</td>
                    <td>
                      <span
                        className={`inventory-status ${
                          getStatus(part) === "Out of Stock"
                            ? "out-of-stock"
                            : getStatus(part) === "Low Stock"
                            ? "quantity-warning"
                            : ""
                        }`}
                      >
                        {getStatus(part)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredParts.length === 0 && (
              <p className="empty-inventory">
                No spare parts found.
              </p>
            )}
          </div>
        )}

        <div className="inventory-table-footer">
          Showing {filteredParts.length} of {parts.length} spare parts
        </div>
      </div>
    </div>
  );
}

export default Inventory;
