import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchBooks } from "./store/booksSlice";
import LoginForm from "./LoginForm";
import {
  authFetch,
  clearAuthSession,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from "./authService";
import "./App.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";
if (!process.env.REACT_APP_API_URL) {
  console.warn("REACT_APP_API_URL is not defined; defaulting to http://127.0.0.1:8000");
}

const App = () => {
  const dispatch = useDispatch();
  const { items: books, loading: booksLoading, error: booksError } = useSelector(
    (state) => state.books
  );

  const [token, setTokenLocal] = useState(() => getToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [helloData, setHelloData] = useState(null);
  const [helloError, setHelloError] = useState(null);

  const loadCurrentUser = useCallback(async (activeToken) => {
    if (!activeToken) {
      setUser(null);
      return;
    }
    try {
      const response = await authFetch(`${API_BASE}/api/auth/me/`, { token: activeToken });
      if (response.ok) {
        const profile = await response.json();
        setUser(profile);
        setStoredUser(profile);
      }
    } catch {
      // Keep stored user if offline/unreachable
    }
  }, []);

  useEffect(() => {
    dispatch(fetchBooks());
    loadCurrentUser(token);

    let active = true;
    const fetchHello = async () => {
      try {
        const response = await authFetch(`${API_BASE}/api/hello`, { token });
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        if (active) {
          setHelloData(data);
          setHelloError(null);
        }
      } catch (err) {
        if (active) {
          setHelloError(err.message || "Failed to fetch /api/hello");
        }
      }
    };

    fetchHello();
    return () => {
      active = false;
    };
  }, [dispatch, token, loadCurrentUser]);

  const handleLogin = async ({ username, password }) => {
    const response = await fetch(`${API_BASE}/api/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || `Login failed (${response.status})`);
    }

    const jwtToken = data.access || data.token || data.access_token;
    if (!jwtToken) {
      throw new Error("Token missing in server response");
    }

    setToken(jwtToken);
    setTokenLocal(jwtToken);

    const resolvedUser = data.user || { username };
    setStoredUser(resolvedUser);
    setUser(resolvedUser);
  };

  const handleLogout = () => {
    clearAuthSession();
    setTokenLocal(null);
    setUser(null);
  };

  const displayName = user?.username || user?.email || "Authenticated User";

  return (
    <main style={{ maxWidth: 720, margin: "2.5rem auto", fontFamily: "sans-serif", padding: "0 1rem" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
        }}
      >
        <h1 style={{ margin: 0 }}>React + Django REST API</h1>
        {token && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span>
              Signed in as <strong>{displayName}</strong>
            </span>
            <button type="button" onClick={handleLogout} style={{ padding: "0.4rem 0.8rem", cursor: "pointer" }}>
              Logout
            </button>
          </div>
        )}
      </header>

      {!token && <LoginForm onLoginSuccess={handleLogin} />}

      {helloData && (
        <p style={{ color: "#444" }}>
          <strong>API Status:</strong> {helloData.message}
        </p>
      )}
      {helloError && <p style={{ color: "crimson" }}>Hello API Error: {helloError}</p>}

      <section style={{ marginTop: "1.5rem" }}>
        <h2>Books List</h2>
        {booksLoading && <p>Loading books from /api/books/...</p>}
        {booksError && <p style={{ color: "crimson" }}>Error: {booksError}</p>}
        {!booksLoading && !booksError && books.length === 0 && (
          <p>No books found yet. Add books via /api/books/ or Django Admin.</p>
        )}
        {!booksLoading && !booksError && books.length > 0 && (
          <ul style={{ paddingLeft: "1.25rem" }}>
            {books.map((book) => (
              <li key={book.id} style={{ marginBottom: "0.5rem" }}>
                <strong>{book.title}</strong> — {book.author}
                {book.published_date ? ` (${book.published_date})` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
};

export default App;