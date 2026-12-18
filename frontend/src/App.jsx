import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  TrendingUp,
  Wrench,
  ShoppingCart,
  Bot,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
  Factory,
  AlertTriangle,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import ReorderPlanner from "./pages/ReorderPlanner";
import Maintenance from "./pages/Maintenance";
import AIAssistant from "./pages/AIAssistant";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import Forecast from "./pages/Forecast";
import Inventory from "./pages/Inventory";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Inventory", icon: Package },
  { name: "Demand Forecast", icon: TrendingUp },
  { name: "Maintenance", icon: Wrench },
  { name: "Reorder Planner", icon: ShoppingCart },
  { name: "AI Assistant", icon: Bot },
];

const demandData = [
  { month: "Jan", demand: 420 },
  { month: "Feb", demand: 580 },
  { month: "Mar", demand: 490 },
  { month: "Apr", demand: 680 },
  { month: "May", demand: 620 },
  { month: "Jun", demand: 790 },
  { month: "Jul", demand: 720 },
  { month: "Aug", demand: 900 },
  { month: "Sep", demand: 820 },
  { month: "Oct", demand: 1050 },
  { month: "Nov", demand: 960 },
  { month: "Dec", demand: 1180 },
];

const stockItems = [
  { name: "Hydraulic Pump", id: "SP-1001", stock: 12, status: "Low Stock" },
  { name: "Bearing Assembly", id: "SP-1002", stock: 85, status: "In Stock" },
  { name: "Cooling Fan", id: "SP-1003", stock: 8, status: "Critical" },
  { name: "Drive Belt", id: "SP-1004", stock: 42, status: "In Stock" },
];

const maintenanceItems = [
  {
    machine: "CNC Machine - 01",
    issue: "High vibration detected",
    priority: "High",
    time: "2 hours ago",
  },
  {
    machine: "Hydraulic Press - 02",
    issue: "Temperature warning",
    priority: "Medium",
    time: "4 hours ago",
  },
  {
    machine: "Conveyor Belt - 03",
    issue: "Routine maintenance due",
    priority: "Low",
    time: "Yesterday",
  },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return (
          <>
            <section className="welcome-section">
              <div>
                <h2>Good morning, Admin 👋</h2>
                <p>
                  Here's what's happening with your manufacturing
                  operations today.
                </p>
              </div>
              <div className="date-label">
                <Clock3 size={16} />
                Operations Overview
              </div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Spare Parts</span>
                  <div className="stat-icon blue"><Package size={20} /></div>
                </div>
                <h2>2,450</h2>
                <div className="stat-footer positive">
                  <ArrowUpRight size={16} />
                  <strong>8.2%</strong>
                  <span>vs last month</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Low Stock Items</span>
                  <div className="stat-icon orange"><AlertTriangle size={20} /></div>
                </div>
                <h2>18</h2>
                <div className="stat-footer negative">
                  <ArrowUpRight size={16} />
                  <strong>4 items</strong>
                  <span>need attention</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Pending Maintenance</span>
                  <div className="stat-icon purple"><Wrench size={20} /></div>
                </div>
                <h2>12</h2>
                <div className="stat-footer positive">
                  <ArrowDownRight size={16} />
                  <strong>2 fewer</strong>
                  <span>than last week</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Predicted Demand</span>
                  <div className="stat-icon green"><TrendingUp size={20} /></div>
                </div>
                <h2>1,280</h2>
                <div className="stat-footer positive">
                  <ArrowUpRight size={16} />
                  <strong>12.5%</strong>
                  <span>forecast growth</span>
                </div>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="panel demand-panel">
                <div className="panel-header">
                  <div>
                    <h3>Spare Parts Demand</h3>
                    <p>Monthly demand overview</p>
                  </div>
                  <select defaultValue="2026">
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                  </select>
                </div>

                <div className="chart-summary">
                  <h2>9,240 <span>units</span></h2>
                  <span className="chart-growth">
                    <ArrowUpRight size={15} />
                    12.8%
                  </span>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={demandData}>
                      <defs>
                        <linearGradient id="demandGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity={0.22} />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="demand"
                        stroke="#2563eb"
                        strokeWidth={3}
                        fill="url(#demandGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel inventory-panel">
                <div className="panel-header">
                  <div>
                    <h3>Inventory Alerts</h3>
                    <p>Parts that need attention</p>
                  </div>
                  <button className="text-button" onClick={() => setActivePage("Inventory")}>
                    View all
                  </button>
                </div>

                <div className="inventory-list">
                  {stockItems.map((item) => (
                    <div className="inventory-item" key={item.id}>
                      <div className="part-avatar"><Package size={19} /></div>
                      <div className="part-info">
                        <strong>{item.name}</strong>
                        <small>{item.id}</small>
                      </div>
                      <div className="stock-info">
                        <strong>{item.stock}</strong>
                        <span className={`stock-badge ${item.status.toLowerCase().replace(" ", "-")}`}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="panel maintenance-panel">
              <div className="panel-header">
                <div>
                  <h3>Maintenance Priorities</h3>
                  <p>Machines requiring attention</p>
                </div>
                <button className="text-button" onClick={() => setActivePage("Maintenance")}>
                  View all
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Machine</th>
                      <th>Reported Issue</th>
                      <th>Priority</th>
                      <th>Reported</th>
                    </tr>
                  </thead>
                  <tbody>
                    {maintenanceItems.map((item) => (
                      <tr key={item.machine}>
                        <td><strong>{item.machine}</strong></td>
                        <td>{item.issue}</td>
                        <td>
                          <span className={`priority-badge ${item.priority.toLowerCase()}`}>
                            {item.priority}
                          </span>
                        </td>
                        <td>{item.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="dashboard-note">
              <CheckCircle2 size={17} />
              <span>
                Dashboard preview uses sample data. Live data and AI
                predictions will be connected through the backend.
              </span>
            </div>
          </>
        );

      case "Inventory":
        return <Inventory />;

      case "Demand Forecast":
        return <Forecast />;
      
      case "Reorder Planner":
        return <ReorderPlanner />;
      case "Maintenance":
        return <Maintenance />;
      case "AI Assistant":
        return <AIAssistant />;

      default: {
        const SelectedIcon =
          navigation.find((item) => item.name === activePage)?.icon ||
          LayoutDashboard;

        return (
          <section className="coming-soon panel">
            <div className="coming-icon">
              <SelectedIcon size={34} />
            </div>
            <h2>{activePage}</h2>
            <p>
              This module is part of the SpareSense platform.
              We'll build its complete interface next.
            </p>
            <button
              className="back-button"
              onClick={() => setActivePage("Dashboard")}
            >
              Back to Dashboard
            </button>
          </section>
        );
      }
    }
  };

  return (
    <div className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Factory size={23} /></div>
          <div>
            <h2>SpareSense</h2>
            <span>INTELLIGENT PLANNING</span>
          </div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            <div>
              <strong>System Operational</strong>
              <small>All services running</small>
            </div>
          </div>
          <p>SPARESENSE v1.0.0</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={22} />
            </button>
            <div>
              <div className="breadcrumb">Workspace / {activePage}</div>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <span>⌘ K</span>
            </div>
            <button className="notification-button">
              <Bell size={19} />
              <span></span>
            </button>
            <div className="profile">
              <div className="avatar">AD</div>
              <div className="profile-info">
                <strong>Admin User</strong>
                <small>Plant Manager</small>
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        <div className="page-content">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default App;
