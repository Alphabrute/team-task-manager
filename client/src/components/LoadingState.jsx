const LoadingState = ({ label = "Loading" }) => (
  <div className="flex min-h-[280px] items-center justify-center">
    <div className="glass-card flex items-center gap-3 px-5 py-4 text-sm font-semibold text-slate-600">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
      {label}
    </div>
  </div>
);

export default LoadingState;
