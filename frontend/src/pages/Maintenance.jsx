
import { useState } from "react";
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Activity,
  Search,
} from "lucide-react";

const initialTasks = [
  {
    id: 1,
    machine: "CNC Machine - 01",
    issue: "High vibration detected",
    priority: "High",
    status: "Pending",
    action: "Inspect motor and bearings",
  },
  {
    id: 2,
    machine: "Hydraulic Press - 02",
    issue: "Temperature warning",
    priority: "Medium",
    status: "Pending",
    action: "Check hydraulic fluid and cooling",
  },
  {
    id: 3,
    machine: "Conveyor Belt - 03",
    issue: "Routine maintenance due",
    priority: "Low",
    status: "Pending",
    action: "Perform routine inspection",
  },
  {
    id: 4,
    machine: "Industrial Pump - 04",
    issue: "Unusual noise detected",
    priority: "High",
    status: "Pending",
    action: "Inspect pump bearings",
  },
];

function Maintenance() {
  const [tasks, setTasks] = useState(initialTasks);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const completeTask = (id) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? { ...task, status: "Completed" }
          : task
      )
    );
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.machine.toLowerCase().includes(search.toLowerCase()) ||
      task.issue.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || task.priority === filter;

    return matchesSearch && matchesFilter;
  });

  const pending = tasks.filter((task) => task.status === "Pending").length;
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const highPriority = tasks.filter(
    (task) => task.priority === "High" && task.status === "Pending"
  ).length;

  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <h2>Maintenance Management</h2>
          <p>Monitor machine issues and prioritize maintenance activities.</p>
        </div>
      </div>

      <div className="inventory-stats">
        <div className="inventory-stat-card">
          <AlertTriangle size={23} color="#dc8b28" />
          <div>
            <span>Pending Tasks</span>
            <h3>{pending}</h3>
          </div>
        </div>

        <div className="inventory-stat-card">
          <Activity size={23} color="#dc4444" />
          <div>
            <span>High Priority</span>
            <h3>{highPriority}</h3>
          </div>
        </div>

        <div className="inventory-stat-card">
          <CheckCircle2 size={23} color="#16a36a" />
          <div>
            <span>Completed Tasks</span>
            <h3>{completed}</h3>
          </div>
        </div>
      </div>

      <div className="panel inventory-table-panel">
        <div className="panel-header">
          <div>
            <h3>Maintenance Work Orders</h3>
            <p>Track machine maintenance and recommended actions.</p>
          </div>
        </div>

        <div className="inventory-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search machines or issues..."
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Machine</th>
                <th>Reported Issue</th>
                <th>Priority</th>
                <th>Recommended Action</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id}>
                  <td><strong>{task.machine}</strong></td>
                  <td>{task.issue}</td>
                  <td>
                    <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td>{task.action}</td>
                  <td>
                    <span className={`stock-badge ${task.status === "Completed" ? "in-stock" : "low-stock"}`}>
                      {task.status}
                    </span>
                  </td>
                  <td>
                    {task.status === "Pending" ? (
                      <button
                        className="text-button"
                        onClick={() => completeTask(task.id)}
                      >
                        Mark Complete
                      </button>
                    ) : (
                      <CheckCircle2 size={18} color="#16a36a" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredTasks.length === 0 && (
            <p style={{ padding: "20px", textAlign: "center" }}>
              No maintenance tasks found.
            </p>
          )}
        </div>
      </div>

      <p style={{ color: "#7b8494", fontSize: "12px" }}>
        <Clock size={13} /> Demo maintenance records. Backend integration will be added next.
      </p>
    </div>
  );
}

export default Maintenance;
