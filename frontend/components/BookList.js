import React, { Profiler, useCallback } from "react";

const getApiBase = () =>
  process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const BookList = React.memo(function BookList({ books = [] }) {
  const handleRender = useCallback(
    (id, phase, actualDuration, baseDuration) => {
      if (typeof window === "undefined") return;

      const payload = {
        component_name: id,
        phase,
        actual_duration: Number(actualDuration.toFixed(2)),
        base_duration: Number(baseDuration.toFixed(2)),
      };

      fetch(`${getApiBase()}/api/metrics/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    },
    []
  );

  return (
    <Profiler id="BookList" onRender={handleRender}>
      <section aria-label="Profiled BookList" className="space-y-2">
        {books.length === 0 ? (
          <p className="text-sm text-gray-600">No books available.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {books.map((book, idx) => (
              <li
                key={book.id ?? `${book.title}-${book.author}-${idx}`}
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
      </section>
    </Profiler>
  );
});

export default BookList;