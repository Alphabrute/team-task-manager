import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, FolderKanban, ListTodo, Plus, Users } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import Alert from "../components/Alert";
import { RoleBadge } from "../components/Badge";
import LoadingState from "../components/LoadingState";
import Modal from "../components/Modal";
import { formatDate } from "../utils/formatters";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const { data } = await api.get("/projects");
      setProjects(data.projects);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await api.post("/projects", form);
      setSuccess("Project created successfully.");
      setForm({ name: "", description: "" });
      setModalOpen(false);
      await loadProjects();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading projects" />;
  }

  return (
    <div className="space-y-7">
      <div className="glass-card overflow-hidden p-6 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">Projects</p>
            <h1 className="mt-2 text-3xl font-black text-slate-950 sm:text-4xl">Your workspaces</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage project members, assign work, and keep team delivery visible from one place.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="primary-button"
          >
            <Plus size={18} />
            New project
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-950">Project portfolio</h2>
          <p className="text-sm text-slate-500">{projects.length} active workspace{projects.length === 1 ? "" : "s"}</p>
        </div>
      </div>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      {projects.length === 0 ? (
        <div className="glass-card border-dashed px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <FolderKanban size={30} />
          </div>
          <h2 className="mt-4 text-xl font-black text-slate-950">No projects yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Create your first project to become its admin and start assigning tasks.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="primary-button mt-6"
          >
            <Plus size={18} />
            Create project
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="group glass-card relative overflow-hidden p-5 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/60"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-teal-400 to-emerald-400" />
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-all duration-200 group-hover:bg-indigo-600 group-hover:text-white">
                    <FolderKanban size={22} />
                  </div>
                  <h2 className="truncate text-xl font-black text-slate-950">{project.name}</h2>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                    {project.description || "No description"}
                  </p>
                </div>
                <RoleBadge role={project.currentUserRole} />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 px-3 py-3">
                  <p className="flex items-center gap-2 text-slate-500">
                    <Users size={15} />
                    Members
                  </p>
                  <p className="mt-2 text-xl font-black text-slate-950">{project._count?.members || 0}</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 px-3 py-3">
                  <p className="flex items-center gap-2 text-slate-500">
                    <ListTodo size={15} />
                    Tasks
                  </p>
                  <p className="mt-2 text-xl font-black text-slate-950">{project._count?.tasks || 0}</p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <CalendarDays size={14} />
                  Created {formatDate(project.createdAt)}
                </p>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-indigo-700 transition-all duration-200 group-hover:gap-2">
                  Open
                  <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title="Create project" onClose={() => setModalOpen(false)}>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Project name</span>
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="form-field"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Description</span>
            <textarea
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              className="form-field min-h-28"
            />
          </label>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="secondary-button"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="primary-button"
            >
              {submitting ? "Creating" : "Create project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Projects;
