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
if (process.env.NODE_ENV !== "production" && !process.env.REACT_APP_API_URL) {
  console.warn("REACT_APP_API_URL is not defined; defaulting to http://127.0.0.1:8000");
}

const App = () => {
  const dispatch = useDispatch();
  const {
    items: books,
    page,
    totalPages,
    hasMore,
    loading: booksLoading,
    error: booksError,
  } = useSelector((state) => state.books);

  const [token, setTokenLocal] = useState(() => getToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [helloData, setHelloData] = useState(null);
  const [helloError, setHelloError] = useState(null);

  const loadCurrentUser = useCallback(async (activeToken, signal) => {
    if (!activeToken) {
      setUser(null);
      return;
    }
    try {
      const response = await authFetch(`${API_BASE}/api/auth/me/`, {
        token: activeToken,
        signal,
      });
      if (response.ok && !signal?.aborted) {
        const profile = await response.json();
        if (!signal?.aborted) {
          setUser(profile);
          setStoredUser(profile);
        }
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        // Keep stored user if offline or unreachable
      }
    }
  }, []);

  useEffect(() => {
    dispatch(fetchBooks(1));
  }, [dispatch]);

  useEffect(() => {
    const controller = new AbortController();
    loadCurrentUser(token, controller.signal);
    return () => controller.abort();
  }, [token, loadCurrentUser]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchHello = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/hello`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        if (!controller.signal.aborted) {
          setHelloData(data);
          setHelloError(null);
        }
      } catch (err) {
        if (err?.name !== "AbortError" && !controller.signal.aborted) {
          setHelloError(err.message || "Failed to fetch /api/hello");
        }
      }
    };

    fetchHello();
    return () => controller.abort();
  }, []);

  const handleLoadMore = () => {
    if (!booksLoading && hasMore) {
      dispatch(fetchBooks(page + 1));
    }
  };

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
    <main className="w-full max-w-full sm:max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 font-sans text-gray-900">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-6 border-b border-gray-200">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">React + Django REST API</h1>
        {token && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-gray-700">
              Signed in as <strong className="font-semibold text-gray-900">{displayName}</strong>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm font-medium text-gray-800 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 cursor-pointer transition-colors"
            >
              Logout
            </button>
          </div>
        )}
      </header>

      {!token && <LoginForm onLoginSuccess={handleLogin} />}

      {helloData && (
        <div className="p-3 mb-6 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-md">
          <strong className="font-semibold text-gray-900">API Status:</strong> {helloData.message}
        </div>
      )}
      {helloError && (
        <p className="mb-6 text-sm text-red-600">Hello API Error: {helloError}</p>
      )}

      <section className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Books List</h2>
          <p className="text-sm text-gray-600" data-testid="page-indicator">
            Page {page} of {totalPages}
          </p>
        </div>

        {booksLoading && books.length === 0 && (
          <p className="text-sm text-gray-600">Loading books from /api/books/...</p>
        )}
        {booksError && (
          <p className="text-sm text-red-600">Error: {booksError}</p>
        )}
        {!booksLoading && !booksError && books.length === 0 && (
          <p className="text-sm text-gray-600">
            No books found yet. Add books via /api/books/ or Django Admin.
          </p>
        )}
        {books.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {books.map((book) => (
              <li
                key={book.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm"
              >
                <div>
                  <strong className="font-semibold text-gray-900">{book.title}</strong>
                  <span className="text-gray-600"> — {book.author}</span>
                </div>
                {book.published_date && (
                  <span className="text-xs text-gray-500">{book.published_date}</span>
                )}
              </li>
            ))}
          </ul>
        )}

        {books.length > 0 && (
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {hasMore ? (
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={booksLoading}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 cursor-pointer transition-colors"
              >
                {booksLoading ? "Loading..." : "Load More"}
              </button>
            ) : (
              <p className="text-sm text-gray-500">You have reached the end of the list.</p>
            )}
          </div>
        )}
      </section>
    </main>
  );
};

export default App;