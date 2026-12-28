import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../Auth";
import { errorMessage } from "../api/client";
import { ErrorMessage } from "../components/Shared";

export default function Login() {
  const { user, signIn, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signIn({ email, password });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-wrap">
      <section className="login">
        <div className="brand dark">
          <span className="brand-icon">O</span>OpsDesk
        </div>
        <h1>Welcome back</h1>
        <p>Sign in to your service operations workspace.</p>
        <ErrorMessage message={error} />
        <form onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </label>
          <button disabled={busy || loading}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="muted">
          Demo accounts and setup details are in README.md.
        </p>
      </section>
    </div>
  );
}
