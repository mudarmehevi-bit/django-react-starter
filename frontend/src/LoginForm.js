import React, { useState } from "react";

const LoginForm = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await onLoginSuccess({ username, password });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
        padding: "1rem",
        border: "1px solid #d0d7de",
        borderRadius: 8,
        marginBottom: "1.5rem",
      }}
    >
      <h2 style={{ margin: 0 }}>Login</h2>
      <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        Username
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
          style={{ padding: "0.5rem" }}
        />
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          style={{ padding: "0.5rem" }}
        />
      </label>
      {error && <p style={{ color: "crimson", margin: 0 }}>{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        style={{ padding: "0.6rem 1rem", cursor: "pointer", width: "fit-content" }}
      >
        {submitting ? "Signing in..." : "Log In"}
      </button>
    </form>
  );
};

export default LoginForm;