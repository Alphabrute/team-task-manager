const alertStyles = {
  error: "border-rose-200 bg-rose-50 text-rose-700 shadow-rose-100/70",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700 shadow-emerald-100/70",
  info: "border-indigo-200 bg-indigo-50 text-indigo-700 shadow-indigo-100/70"
};

const Alert = ({ type = "info", children }) => {
  if (!children) {
    return null;
  }

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm ${alertStyles[type] || alertStyles.info}`}>
      {children}
    </div>
  );
};

export default Alert;
