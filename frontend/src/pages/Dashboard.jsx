import { useEffect, useState } from "react";
import api from "../api/axios.js";
import TaskTable from "../components/TaskTable.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard")
      .then(({ data }) => setDashboard(data))
      .catch((err) => setError(err.response?.data?.message || "Could not load dashboard"));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!dashboard) return <p>Loading dashboard...</p>;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {user.name}.</p>
        </div>
      </div>

      <div className="summary-grid">
        {Object.entries(dashboard.statusSummary).map(([status, count]) => (
          <div className="metric" key={status}>
            <span>{status}</span>
            <strong>{count}</strong>
          </div>
        ))}
        <div className="metric danger">
          <span>Overdue</span>
          <strong>{dashboard.overdueTasks.length}</strong>
        </div>
      </div>

      <h2>Assigned to you</h2>
      <TaskTable tasks={dashboard.assignedTasks} />

      <h2>Overdue tasks</h2>
      <TaskTable tasks={dashboard.overdueTasks} />
    </section>
  );
};

export default Dashboard;
