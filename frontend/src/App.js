import React, { useState, useEffect } from "react";
import "./App.css";

const API_BASE = process.env.REACT_APP_API_URL || "";

const App = () => {
  const [helloData, setHelloData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHello = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/hello`);
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        setHelloData(data);
        setError(null);
      } catch (err) {
        setError(err.message || "Failed to fetch /api/hello");
      } finally {
        setLoading(false);
      }
    };

    fetchHello();
  }, []);

  const { message, status } = helloData || {};

  return (
    <main style={{ maxWidth: 640, margin: "3rem auto", fontFamily: "sans-serif", padding: "0 1rem" }}>
      <h1>React + Django REST API Starter</h1>
      {loading && <p>Loading message from /api/hello...</p>}
      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}
      {helloData && (
        <div style={{ padding: "1rem", border: "1px solid #ccc", borderRadius: 8 }}>
          <p><strong>Message:</strong> {message}</p>
          <p><strong>Status:</strong> {status}</p>
        </div>
      )}
    </main>
  );
};

export default App;