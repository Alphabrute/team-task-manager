import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, UserPlus } from "lucide-react";
import { getErrorMessage } from "../api/client";
import Alert from "../components/Alert";
import { useAuth } from "../context/AuthContext";

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signup(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-surface flex min-h-screen items-center justify-center px-4 py-10">
      <div className="glass-card w-full max-w-md p-7 sm:p-8">
        <div className="mb-6">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-lg font-black text-white shadow-lg shadow-indigo-500/20">
            T
          </div>
          <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">Team Task Manager</p>
          <h1 className="mt-2 text-3xl font-black text-slate-950">Create account</h1>
          <p className="mt-2 text-sm text-slate-500">Start a workspace and become project admin automatically.</p>
        </div>

        <Alert type="error">{error}</Alert>

        <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 text-sm text-indigo-800">
          <div className="flex items-start gap-3">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-indigo-600" />
            <p>Create projects, invite existing users, and assign tasks from one polished dashboard.</p>
          </div>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Name</span>
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="form-field"
              placeholder="Your name"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              className="form-field"
              placeholder="you@example.com"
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
              placeholder="Minimum 6 characters"
              minLength={6}
              required
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="primary-button w-full"
          >
            <UserPlus size={18} />
            {submitting ? "Creating account" : "Sign up"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link className="font-semibold text-indigo-700 hover:text-indigo-800" to="/login">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
