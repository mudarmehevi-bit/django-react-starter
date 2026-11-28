import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchBooks } from "./store/booksSlice";
import "./App.css";

const API_BASE = process.env.REACT_APP_API_URL || "";

const App = () => {
  const dispatch = useDispatch();
  const { items: books, loading: booksLoading, error: booksError } = useSelector(
    (state) => state.books
  );

  const [helloData, setHelloData] = useState(null);
  const [helloError, setHelloError] = useState(null);

  useEffect(() => {
    dispatch(fetchBooks());
  }, [dispatch]);

  useEffect(() => {
    const fetchHello = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/hello`);
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        setHelloData(data);
        setHelloError(null);
      } catch (err) {
        setHelloError(err.message || "Failed to fetch /api/hello");
      }
    };

    fetchHello();
  }, []);

  return (
    <main style={{ maxWidth: 720, margin: "2.5rem auto", fontFamily: "sans-serif", padding: "0 1rem" }}>
      <h1>React + Django REST API</h1>

      {helloData && (
        <p style={{ color: "#444" }}>
          <strong>API Status:</strong> {helloData.message}
        </p>
      )}
      {helloError && <p style={{ color: "crimson" }}>Hello API Error: {helloError}</p>}

      <section style={{ marginTop: "1.5rem" }}>
        <h2>Books List (Redux Toolkit)</h2>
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