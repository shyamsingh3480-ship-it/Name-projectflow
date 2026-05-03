import { Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios.js";
import TaskTable from "../components/TaskTable.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const initialTask = {
  title: "",
  description: "",
  assignedTo: "",
  dueDate: "",
  status: "Todo"
};

const ProjectPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedMember, setSelectedMember] = useState("");
  const [taskForm, setTaskForm] = useState(initialTask);
  const [error, setError] = useState("");

  const isAdminOwner = project?.createdBy?._id === user.id;

  const availableUsers = useMemo(() => {
    const memberIds = new Set(project?.members.map((member) => member._id));
    return users.filter((candidate) => !memberIds.has(candidate._id));
  }, [project, users]);

  const loadProject = async () => {
    const { data } = await api.get(`/projects/${id}`);
    setProject(data.project);
    setTasks(data.tasks);
  };

  useEffect(() => {
    loadProject().catch((err) => setError(err.response?.data?.message || "Could not load project"));
    api.get("/users").then(({ data }) => setUsers(data.users)).catch(() => setUsers([]));
  }, [id]);

  const addMember = async (event) => {
    event.preventDefault();
    if (!selectedMember) return;
    await api.post(`/projects/${id}/members`, { userId: selectedMember });
    setSelectedMember("");
    loadProject();
  };

  const removeMember = async (userId) => {
    await api.delete(`/projects/${id}/members/${userId}`);
    loadProject();
  };

  const createTask = async (event) => {
    event.preventDefault();
    await api.post("/tasks", { ...taskForm, projectId: id });
    setTaskForm(initialTask);
    loadProject();
  };

  const updateStatus = async (taskId, status) => {
    const { data } = await api.patch(`/tasks/${taskId}/status`, { status });
    setTasks((current) => current.map((task) => (task._id === taskId ? data.task : task)));
  };

  if (error) return <div className="alert">{error}</div>;
  if (!project) return <p>Loading project...</p>;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>{project.name}</h1>
          <p>{project.description || "No description"}</p>
        </div>
      </div>

      <div className="two-column">
        <div>
          <h2>Members</h2>
          {isAdminOwner && (
            <form className="inline-form compact" onSubmit={addMember}>
              <select value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)}>
                <option value="">Select user</option>
                {availableUsers.map((candidate) => (
                  <option value={candidate._id} key={candidate._id}>
                    {candidate.name} ({candidate.role})
                  </option>
                ))}
              </select>
              <button type="submit">
                <Plus size={16} /> Add
              </button>
            </form>
          )}
          <div className="member-list">
            {project.members.map((member) => (
              <div className="member-row" key={member._id}>
                <span>
                  <strong>{member.name}</strong>
                  {member.email}
                </span>
                {isAdminOwner && member._id !== project.createdBy._id && (
                  <button className="icon-button" onClick={() => removeMember(member._id)} title="Remove member">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {isAdminOwner && (
          <form className="panel-form" onSubmit={createTask}>
            <h2>Create task</h2>
            <input placeholder="Title" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
            <textarea
              placeholder="Description"
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
            />
            <select
              value={taskForm.assignedTo}
              onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
              required
            >
              <option value="">Assign to</option>
              {project.members.map((member) => (
                <option value={member._id} key={member._id}>
                  {member.name}
                </option>
              ))}
            </select>
            <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} required />
            <button type="submit">Create task</button>
          </form>
        )}
      </div>

      <h2>Tasks</h2>
      <TaskTable
        tasks={tasks}
        allowStatusUpdate={true}
        canUpdateTask={(task) => isAdminOwner || task.assignedTo?._id === user.id}
        onStatusChange={updateStatus}
      />
    </section>
  );
};

export default ProjectPage;
