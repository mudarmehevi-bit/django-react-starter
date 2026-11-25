import { useEffect, useState } from "react";
import "./App.css";

const API_BASE = process.env.REACT_APP_API_URL || "";

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/api/hello`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error ${res.status}`);
        }
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to fetch /api/hello");
        setLoading(false);
      });
  }, []);

  return (
    <main style={{ maxWidth: 640, margin: "3rem auto", fontFamily: "sans-serif", padding: "0 1rem" }}>
      <h1>React + Django REST API Starter</h1>
      {loading && <p>Loading message from /api/hello...</p>}
      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}
      {data && (
        <div style={{ padding: "1rem", border: "1px solid #ccc", borderRadius: 8 }}>
          <p><strong>Message:</strong> {data.message}</p>
          <p><strong>Status:</strong> {data.status}</p>
        </div>
      )}
    </main>
  );
}

export default App;
