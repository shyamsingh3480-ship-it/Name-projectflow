import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");

  const loadProjects = async () => {
    const { data } = await api.get("/projects");
    setProjects(data.projects);
  };

  useEffect(() => {
    loadProjects().catch((err) => setError(err.response?.data?.message || "Could not load projects"));
  }, []);

  const createProject = async (event) => {
    event.preventDefault();
    await api.post("/projects", form);
    setForm({ name: "", description: "" });
    loadProjects();
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p>Projects available to your account.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      {user.role === "Admin" && (
        <form className="inline-form" onSubmit={createProject}>
          <input placeholder="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button type="submit">
            <Plus size={16} /> Create
          </button>
        </form>
      )}

      <div className="project-grid">
        {projects.map((project) => (
          <Link className="project-card" to={`/projects/${project._id}`} key={project._id}>
            <strong>{project.name}</strong>
            <p>{project.description || "No description"}</p>
            <span>{project.members.length} members</span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default Projects;
