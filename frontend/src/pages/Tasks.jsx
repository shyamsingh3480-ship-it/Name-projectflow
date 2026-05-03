import { useEffect, useState } from "react";
import api from "../api/axios.js";
import TaskTable from "../components/TaskTable.jsx";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/tasks")
      .then(({ data }) => setTasks(data.tasks))
      .catch((err) => setError(err.response?.data?.message || "Could not load tasks"));
  }, []);

  const updateStatus = async (taskId, status) => {
    const { data } = await api.patch(`/tasks/${taskId}/status`, { status });
    setTasks((current) => current.map((task) => (task._id === taskId ? data.task : task)));
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Tasks</h1>
          <p>Review and update work assigned to you.</p>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <TaskTable tasks={tasks} allowStatusUpdate={true} onStatusChange={updateStatus} />
    </section>
  );
};

export default Tasks;
