import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock3, ListTodo, Users } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import Alert from "../components/Alert";
import LoadingState from "../components/LoadingState";
import { PriorityBadge, StatusBadge } from "../components/Badge";
import { formatDate, isOverdue } from "../utils/formatters";

const StatCard = ({ label, value, icon: Icon, accent, bar }) => (
  <div className="glass-card group relative overflow-hidden p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100/60">
    <div className={`absolute inset-x-0 top-0 h-1 ${bar}`} />
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <p className="mt-3 text-4xl font-black tracking-tight text-slate-950">{value}</p>
      </div>
      <div className={`rounded-2xl p-3 transition-all duration-200 group-hover:scale-105 ${accent}`}>
        <Icon size={24} />
      </div>
    </div>
  </div>
);

const TaskList = ({ title, tasks, emptyLabel }) => (
  <section className="glass-card overflow-hidden">
    <div className="border-b border-slate-200 bg-white/70 px-5 py-4">
      <h2 className="text-base font-bold text-slate-950">{title}</h2>
    </div>
    <div className="divide-y divide-slate-100">
      {tasks.length === 0 ? (
        <p className="px-5 py-8 text-sm text-slate-500">{emptyLabel}</p>
      ) : (
        tasks.map((task) => (
          <div key={task.id} className="px-5 py-4 transition-colors duration-200 hover:bg-slate-50">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-slate-950">{task.title}</p>
                  {isOverdue(task) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600 ring-1 ring-rose-100">
                      <AlertTriangle size={14} />
                      Overdue
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {task.project?.name} - {task.assignedTo?.name} - {formatDate(task.dueDate)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  </section>
);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard")
      .then(({ data: dashboard }) => setData(dashboard))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingState label="Loading dashboard" />;
  }

  const statusCounts = data?.tasksByStatus || {};
  const overdueCount = data?.overdueTasks?.length || 0;

  return (
    <div className="space-y-7">
      <div className="glass-card p-6 sm:p-7">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">Dashboard</p>
          <h1 className="text-3xl font-black text-slate-950 sm:text-4xl">Team workload</h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-500">
            Track active work, deadlines, and user load across the projects you can access.
          </p>
        </div>
      </div>

      <Alert type="error">{error}</Alert>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total tasks"
          value={data?.totalTasks || 0}
          icon={ListTodo}
          accent="bg-indigo-50 text-indigo-700"
          bar="bg-indigo-500"
        />
        <StatCard
          label="To do"
          value={statusCounts.TODO || 0}
          icon={Clock3}
          accent="bg-slate-100 text-slate-700"
          bar="bg-slate-400"
        />
        <StatCard
          label="In progress"
          value={statusCounts.IN_PROGRESS || 0}
          icon={Users}
          accent="bg-amber-50 text-amber-700"
          bar="bg-amber-400"
        />
        <StatCard
          label="Done"
          value={statusCounts.DONE || 0}
          icon={CheckCircle2}
          accent="bg-emerald-50 text-emerald-700"
          bar="bg-emerald-500"
        />
        <StatCard
          label="Overdue"
          value={overdueCount}
          icon={AlertTriangle}
          accent="bg-rose-50 text-rose-700"
          bar="bg-rose-500"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="glass-card overflow-hidden">
          <div className="border-b border-slate-200 bg-white/70 px-5 py-4">
            <h2 className="text-base font-bold text-slate-950">Tasks per user</h2>
            <p className="mt-1 text-sm text-slate-500">Visible for projects where you are admin.</p>
          </div>
          <div className="divide-y divide-slate-100">
            {(data?.tasksPerUser || []).length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-500">No admin project workload yet.</p>
            ) : (
              data.tasksPerUser.map((item) => (
                <div key={item.userId} className="px-5 py-4 transition-colors duration-200 hover:bg-slate-50">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-black text-indigo-700">
                        {item.name?.[0]?.toUpperCase() || "U"}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-950">{item.name}</p>
                        <p className="truncate text-sm text-slate-500">{item.email}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-black text-slate-900">
                      {item.count}
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-teal-400"
                      style={{ width: `${Math.min(100, item.count * 18)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <TaskList
          title="Overdue tasks"
          tasks={data?.overdueTasks || []}
          emptyLabel="No overdue tasks."
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <TaskList
          title="Upcoming tasks"
          tasks={data?.upcomingTasks || []}
          emptyLabel="No tasks due in the next 7 days."
        />
        <TaskList
          title="Recent tasks"
          tasks={data?.recentTasks || []}
          emptyLabel="No recent task activity."
        />
      </div>
    </div>
  );
};

export default Dashboard;
