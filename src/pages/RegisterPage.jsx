import { useState } from "react";
import { apiRegister } from "../api";
import LeftPanel from "../components/LeftPanel";
import { IconAlert, IconCheck } from "../components/Icons";

export default function RegisterPage({ onBack }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", roles: "ROLE_USER" });
  const [loading, setLoad] = useState(false);
  const [error, setError] = useState("");
  const [success, setOk] = useState(false);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handle = async () => {
    if (!form.name || !form.email || !form.password) {
      setError("All fields are required.");
      return;
    }
    setError("");
    setLoad(true);
    try {
      const res = await apiRegister(form);
      if (res.ok) {
        setOk(true);
        setTimeout(onBack, 1800);
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.message || `Error ${res.status}: Registration failed.`);
      }
    } catch {
      setError("Cannot connect to server.");
    } finally {
      setLoad(false);
    }
  };

  return (
    <div className="app-shell">
      <LeftPanel mode="register" />
      <div className="panel-right">
        <div className="form-card">
          <h2>Register</h2>
          <p className="subtitle">Create your new account</p>
          {error && (
            <div className="alert alert-error">
              <IconAlert />
              {error}
            </div>
          )}
          {success && (
            <div className="alert alert-success">
              <IconCheck />Registered! Redirecting…
            </div>
          )}
          <div className="field">
            <label>Full Name</label>
            <input placeholder="John Doe" value={form.name} onChange={set("name")} disabled={loading || success} />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} disabled={loading || success} />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={set("password")} disabled={loading || success} />
          </div>
          <div className="field">
            <label>Role</label>
            <select value={form.roles} onChange={set("roles")} disabled={loading || success}>
              <option value="ROLE_USER">ROLE_USER</option>
              <option value="ROLE_ADMIN">ROLE_ADMIN</option>
              <option value="ROLE_MODERATOR">ROLE_MODERATOR</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={handle} disabled={loading || success}>
            {loading ? (
              <>
                <div className="spinner" />&nbsp;Registering…
              </>
            ) : (
              <>
                <IconCheck />Create Account
              </>
            )}
          </button>
          <div className="divider">or</div>
          <button className="btn btn-outline" onClick={onBack} disabled={loading}>
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
