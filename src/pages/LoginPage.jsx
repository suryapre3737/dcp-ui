import { useState } from "react";
import { apiLogin, apiUserInfo } from "../api";
import LeftPanel from "../components/LeftPanel";
import { IconAlert, IconUser } from "../components/Icons";

export default function LoginPage({ onLogin, onRegister }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handle = async () => {
    if (!form.username || !form.password) {
      setError("Please enter your email and password.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await apiLogin({ username: form.username, password: form.password });
      if (res.ok) {
        const authHeader = res.headers.get("Authorization");
        const data = await res.json().catch(() => ({}));
        const token = authHeader || data.token || data.access_token || "";
        if (!token) {
          setError("Login succeeded but no token returned. Ensure server sends Access-Control-Expose-Headers: Authorization.");
          setLoading(false);
          return;
        }
        const infoRes = await apiUserInfo({ username: form.username}, token);
        if (infoRes.ok) {
          const user = await infoRes.json();
          onLogin(user, token);
        } else {
          setError("Login succeeded but failed to load user info.");
        }
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.message || "Invalid credentials. Please try again.");
      }
    } catch {
      setError("Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <LeftPanel mode="login" />
      <div className="panel-right">
        <div className="form-card">
          <h2>Sign In</h2>
          <p className="subtitle">Enter your credentials to continue</p>
          {error && (
            <div className="alert alert-error">
              <IconAlert />
              {error}
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.username}
              onChange={set("username")}
              onKeyDown={(e) => e.key === "Enter" && handle()}
              disabled={loading}
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={set("password")}
              onKeyDown={(e) => e.key === "Enter" && handle()}
              disabled={loading}
            />
          </div>
          <button className="btn btn-primary" onClick={handle} disabled={loading}>
            {loading ? (
              <>
                <div className="spinner" />&nbsp;Signing in…
              </>
            ) : (
              <>
                <IconUser />Sign In
              </>
            )}
          </button>
          <div className="divider">don't have an account?</div>
          <button className="btn btn-outline" onClick={onRegister} disabled={loading}>
            Create an Account
          </button>
        </div>
      </div>
    </div>
  );
}
