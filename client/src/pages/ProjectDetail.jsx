import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarClock,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  Users
} from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import Alert from "../components/Alert";
import { PriorityBadge, RoleBadge, StatusBadge } from "../components/Badge";
import LoadingState from "../components/LoadingState";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import {
  dateInputToIso,
  formatDate,
  isOverdue,
  statusLabel,
  toDateInputValue
} from "../utils/formatters";

const emptyTaskForm = (members = []) => ({
  title: "",
  description: "",
  dueDate: "",
  priority: "MEDIUM",
  status: "TODO",
  assignedToId: members[0]?.user?.id ? String(members[0].user.id) : ""
});

const fieldClass = "form-field";

const ProjectDetail = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [memberEmail, setMemberEmail] = useState("");
  const [taskForm, setTaskForm] = useState(emptyTaskForm());
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [savingTaskId, setSavingTaskId] = useState(null);

  const loadProject = useCallback(async () => {
    try {
      const { data } = await api.get(`/projects/${projectId}`);
      setProject(data.project);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const isAdmin = project?.currentUserRole === "ADMIN";

  const adminCount = useMemo(
    () => project?.members?.filter((member) => member.role === "ADMIN").length || 0,
    [project]
  );

  const openCreateTask = () => {
    setEditingTask(null);
    setTaskForm(emptyTaskForm(project?.members || []));
    setTaskModalOpen(true);
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || "",
      dueDate: toDateInputValue(task.dueDate),
      priority: task.priority,
      status: task.status,
      assignedToId: String(task.assignedToId)
    });
    setTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    setTaskModalOpen(false);
    setEditingTask(null);
    setTaskForm(emptyTaskForm(project?.members || []));
  };

  const handleAddMember = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await api.post(`/projects/${projectId}/members`, { email: memberEmail });
      setSuccess("Member added successfully.");
      setMemberEmail("");
      setMemberModalOpen(false);
      await loadProject();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveMember = async (member) => {
    const confirmed = window.confirm(`Remove ${member.user.name} from this project?`);
    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/projects/${projectId}/members/${member.userId}`);
      setSuccess("Member removed successfully.");
      await loadProject();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await api.post(`/projects/${projectId}/tasks`, {
        ...taskForm,
        dueDate: dateInputToIso(taskForm.dueDate),
        assignedToId: Number(taskForm.assignedToId)
      });
      setSuccess("Task created successfully.");
      closeTaskModal();
      await loadProject();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateTask = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await api.patch(`/tasks/${editingTask.id}`, {
        ...taskForm,
        dueDate: dateInputToIso(taskForm.dueDate),
        assignedToId: Number(taskForm.assignedToId)
      });
      setSuccess("Task updated successfully.");
      closeTaskModal();
      await loadProject();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTask = async (task) => {
    const confirmed = window.confirm(`Delete "${task.title}"?`);
    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/tasks/${task.id}`);
      setSuccess("Task deleted successfully.");
      await loadProject();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleMemberStatusChange = async (task, status) => {
    setError("");
    setSuccess("");
    setSavingTaskId(task.id);

    try {
      await api.patch(`/tasks/${task.id}`, { status });
      setSuccess("Task status updated.");
      await loadProject();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingTaskId(null);
    }
  };

  if (loading) {
    return <LoadingState label="Loading project" />;
  }

  if (!project) {
    return (
      <div className="space-y-4">
        <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700">
          <ArrowLeft size={16} />
          Projects
        </Link>
        <Alert type="error">{error || "Project not found"}</Alert>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="glass-card overflow-hidden p-6 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700">
            <ArrowLeft size={16} />
            Projects
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-black text-slate-950 sm:text-4xl">{project.name}</h1>
            <RoleBadge role={project.currentUserRole} />
          </div>
          {project.description && <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{project.description}</p>}
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
              <CalendarClock size={16} />
              Created {formatDate(project.createdAt)}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 font-semibold text-indigo-700">
              <Users size={16} />
              {project.members.length} members
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">
              {project.tasks.length} visible tasks
            </span>
          </div>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setMemberModalOpen(true)}
              className="secondary-button"
            >
              <UserPlus size={17} />
              Add member
            </button>
            <button
              type="button"
              onClick={openCreateTask}
              className="primary-button"
            >
              <Plus size={17} />
              Create task
            </button>
          </div>
        )}
        </div>
      </div>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      <section className="glass-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white/70 px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-indigo-50 p-2 text-indigo-700">
              <Users size={18} />
            </div>
            <h2 className="font-bold text-slate-950">Members</h2>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">{project.members.length}</span>
        </div>
        <div className="divide-y divide-slate-100">
          {project.members.map((member) => {
            const isOnlyAdminSelf =
              member.role === "ADMIN" && member.userId === user?.id && adminCount <= 1;

            return (
              <div
                key={member.id}
                className="flex flex-col gap-3 px-5 py-4 transition-colors duration-200 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-black text-indigo-700">
                    {member.user.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="min-w-0">
                  <p className="truncate font-bold text-slate-950">{member.user.name}</p>
                  <p className="text-sm text-slate-500">{member.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <RoleBadge role={member.role} />
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member)}
                      disabled={isOnlyAdminSelf}
                      className="danger-button"
                      title={isOnlyAdminSelf ? "The only admin cannot remove themselves" : "Remove member"}
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="glass-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-white/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-950">Tasks</h2>
            <p className="text-sm text-slate-500">
              {isAdmin ? "All project tasks" : "Assigned to you"}
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={openCreateTask}
              className="primary-button"
            >
              <Plus size={17} />
              Create task
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          {project.tasks.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <Plus size={22} />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-700">No tasks to show.</p>
              <p className="mt-1 text-sm text-slate-500">
                {isAdmin ? "Create the first task for this project." : "Assigned tasks will appear here."}
              </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Task</th>
                  <th className="px-5 py-3">Assignee</th>
                  <th className="px-5 py-3">Due</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  {isAdmin && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {project.tasks.map((task) => (
                  <tr
                    key={task.id}
                    className={`transition-colors duration-200 hover:bg-slate-50 ${
                      isOverdue(task) ? "bg-rose-50/70 shadow-[inset_4px_0_0_#fb7185]" : "bg-white"
                    }`}
                  >
                    <td className="min-w-72 px-5 py-4 align-top">
                      <p className="font-bold text-slate-950">{task.title}</p>
                      {task.description && <p className="mt-1 text-sm text-slate-500">{task.description}</p>}
                    </td>
                    <td className="min-w-48 px-5 py-4 align-top">
                      <p className="font-medium text-slate-900">{task.assignedTo?.name}</p>
                      <p className="text-xs text-slate-500">{task.assignedTo?.email}</p>
                    </td>
                    <td className="min-w-36 px-5 py-4 align-top">
                      <p className={isOverdue(task) ? "font-semibold text-rose-700" : "text-slate-700"}>
                        {formatDate(task.dueDate)}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="min-w-44 px-5 py-4 align-top">
                      {isAdmin ? (
                        <StatusBadge status={task.status} />
                      ) : (
                        <select
                          value={task.status}
                          disabled={savingTaskId === task.id}
                          onChange={(event) => handleMemberStatusChange(task, event.target.value)}
                          className="focus-ring rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm"
                        >
                          {Object.entries(statusLabel).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-4 text-right align-top">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditTask(task)}
                            className="focus-ring rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition-all duration-200 hover:bg-indigo-50 hover:text-indigo-700"
                            aria-label={`Edit ${task.title}`}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task)}
                            className="focus-ring rounded-xl border border-rose-200 bg-white p-2 text-rose-700 transition-all duration-200 hover:bg-rose-50"
                            aria-label={`Delete ${task.title}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <Modal open={memberModalOpen} title="Add member" onClose={() => setMemberModalOpen(false)}>
        <form className="space-y-4" onSubmit={handleAddMember}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Member email</span>
            <input
              type="email"
              value={memberEmail}
              onChange={(event) => setMemberEmail(event.target.value)}
              className={fieldClass}
              placeholder="member@example.com"
              required
            />
          </label>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setMemberModalOpen(false)}
              className="secondary-button"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="primary-button"
            >
              {submitting ? "Adding" : "Add member"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={taskModalOpen}
        title={editingTask ? "Edit task" : "Create task"}
        onClose={closeTaskModal}
      >
        <form className="space-y-4" onSubmit={editingTask ? handleUpdateTask : handleCreateTask}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Title</span>
            <input
              type="text"
              value={taskForm.title}
              onChange={(event) => setTaskForm((prev) => ({ ...prev, title: event.target.value }))}
              className={fieldClass}
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Description</span>
            <textarea
              value={taskForm.description}
              onChange={(event) => setTaskForm((prev) => ({ ...prev, description: event.target.value }))}
              className={`${fieldClass} min-h-24`}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Due date</span>
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(event) => setTaskForm((prev) => ({ ...prev, dueDate: event.target.value }))}
                className={fieldClass}
                required
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Assignee</span>
              <select
                value={taskForm.assignedToId}
                onChange={(event) => setTaskForm((prev) => ({ ...prev, assignedToId: event.target.value }))}
                className={fieldClass}
                required
              >
                {project.members.map((member) => (
                  <option key={member.userId} value={member.user.id}>
                    {member.user.name} ({member.user.email})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Priority</span>
              <select
                value={taskForm.priority}
                onChange={(event) => setTaskForm((prev) => ({ ...prev, priority: event.target.value }))}
                className={fieldClass}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Status</span>
              <select
                value={taskForm.status}
                onChange={(event) => setTaskForm((prev) => ({ ...prev, status: event.target.value }))}
                className={fieldClass}
              >
                {Object.entries(statusLabel).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={closeTaskModal}
              className="secondary-button"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="primary-button"
            >
              {submitting ? "Saving" : editingTask ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectDetail;
