import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, FolderKanban, LogIn, ShieldCheck } from "lucide-react";
import { getErrorMessage } from "../api/client";
import Alert from "../components/Alert";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(form);
      const redirectTo = location.state?.from?.pathname || "/dashboard";
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <div className="relative hidden flex-1 overflow-hidden px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.35),transparent_32rem),radial-gradient(circle_at_80%_80%,rgba(20,184,166,0.26),transparent_28rem)]" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-lg font-black text-indigo-700 shadow-xl">
              T
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-teal-200">Team Task Manager</p>
              <p className="text-sm text-slate-300">Project roles, tasks, and delivery</p>
            </div>
          </div>
          <h1 className="mt-14 max-w-xl text-5xl font-black leading-tight">
            Clear project ownership, cleaner delivery.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-slate-300">
            A focused workspace for admins to assign work and members to keep progress moving.
          </p>
        </div>
        <div className="relative grid max-w-xl grid-cols-3 gap-3 text-sm text-slate-200">
          {[
            { label: "Projects", icon: FolderKanban },
            { label: "Secure auth", icon: ShieldCheck },
            { label: "Task status", icon: CheckCircle2 }
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <item.icon size={20} className="mb-4 text-teal-200" />
              <p className="font-semibold">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-10 sm:px-6">
        <div className="glass-card w-full max-w-md p-7 sm:p-8">
          <div className="mb-6">
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">Welcome back</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Login</h2>
            <p className="mt-2 text-sm text-slate-500">Use your seeded demo account or a newly created account.</p>
          </div>

          <Alert type="error">{error}</Alert>

          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                className="form-field"
                required
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Password</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                className="form-field"
                minLength={6}
                required
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="primary-button w-full"
            >
              <LogIn size={18} />
              {submitting ? "Logging in" : "Login"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            New here?{" "}
            <Link className="font-semibold text-indigo-700 hover:text-indigo-800" to="/signup">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
