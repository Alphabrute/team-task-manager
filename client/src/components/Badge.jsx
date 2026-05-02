import { statusLabel } from "../utils/formatters";

const statusClasses = {
  TODO: "bg-slate-100 text-slate-700 ring-slate-200",
  IN_PROGRESS: "bg-amber-50 text-amber-700 ring-amber-200",
  DONE: "bg-emerald-50 text-emerald-700 ring-emerald-200"
};

const priorityClasses = {
  LOW: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  MEDIUM: "bg-amber-50 text-amber-700 ring-amber-200",
  HIGH: "bg-rose-50 text-rose-700 ring-rose-200"
};

const roleClasses = {
  ADMIN: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  MEMBER: "bg-slate-100 text-slate-700 ring-slate-200"
};

export const Badge = ({ children, className = "" }) => (
  <span
    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${className}`}
  >
    {children}
  </span>
);

export const StatusBadge = ({ status }) => (
  <Badge className={statusClasses[status] || statusClasses.TODO}>
    {statusLabel[status] || status}
  </Badge>
);

export const PriorityBadge = ({ priority }) => (
  <Badge className={priorityClasses[priority] || priorityClasses.MEDIUM}>
    {priority}
  </Badge>
);

export const RoleBadge = ({ role }) => (
  <Badge className={roleClasses[role] || roleClasses.MEMBER}>{role}</Badge>
);
