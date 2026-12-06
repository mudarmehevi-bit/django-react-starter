import React, { useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ApolloProvider } from "@apollo/client/react";
import { fetchBooks } from "./store/booksSlice";
import LoginForm from "./LoginForm";
import { AuthProvider } from "./context/AuthContext";
import useAuth from "./hooks/useAuth";
import PrivateRoute from "./components/PrivateRoute";
import BooksGraphQL from "./components/BooksGraphQL";
import apolloClient from "./apolloClient";
import "./App.css";

const getApiBase = () => process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

const BooksPage = () => {
  const dispatch = useDispatch();
  const {
    items: books,
    page,
    totalPages,
    hasMore,
    loading: booksLoading,
    error: booksError,
  } = useSelector((state) => state.books);

  useEffect(() => {
    dispatch(fetchBooks(1));
  }, [dispatch]);

  const handleLoadMore = () => {
    if (!booksLoading && hasMore) {
      dispatch(fetchBooks(page + 1));
    }
  };

  return (
    <>
      <section
        aria-label="Books List"
        className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm"
      >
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

      <BooksGraphQL />
    </>
  );
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLoginSuccess = async (credentials) => {
    await login(credentials);
    navigate("/books", { replace: true });
  };

  return <LoginForm onLoginSuccess={handleLoginSuccess} />;
};

const AppContent = () => {
  const { user, token, logout } = useAuth();
  const [helloData, setHelloData] = useState(null);
  const [helloError, setHelloError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const apiBase = getApiBase();

    const fetchHello = async () => {
      try {
        const response = await fetch(`${apiBase}/api/hello`, {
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

  const displayName = user?.username || user?.email || "Authenticated User";

  return (
    <main className="w-full max-w-full sm:max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 font-sans text-gray-900">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-6 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">React + Django REST API</h1>
          <nav className="flex items-center gap-3 text-sm">
            <Link to="/books" className="text-blue-600 hover:underline">
              Books
            </Link>
            {!token && (
              <Link to="/login" className="text-blue-600 hover:underline">
                Login
              </Link>
            )}
          </nav>
        </div>
        {token && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-gray-700">
              Signed in as <strong className="font-semibold text-gray-900">{displayName}</strong>
            </span>
            <button
              type="button"
              onClick={logout}
              className="px-3 py-1.5 text-sm font-medium text-gray-800 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 cursor-pointer transition-colors"
            >
              Logout
            </button>
          </div>
        )}
      </header>

      {helloData && (
        <div className="p-3 mb-6 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-md">
          <strong className="font-semibold text-gray-900">API Status:</strong> {helloData.message}
        </div>
      )}
      {helloError && (
        <p className="mb-6 text-sm text-red-600">Hello API Error: {helloError}</p>
      )}

      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/books"
          element={
            <PrivateRoute>
              <BooksPage />
            </PrivateRoute>
          }
        />
        <Route path="/" element={<Navigate to="/books" replace />} />
        <Route path="*" element={<Navigate to="/books" replace />} />
      </Routes>
    </main>
  );
};

const App = () => (
  <ApolloProvider client={apolloClient}>
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  </ApolloProvider>
);

export default App;