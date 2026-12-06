import React, { memo, useMemo } from "react";
import { gql, useQuery } from "@apollo/client";

export const BOOKS_QUERY = gql`
  query GetBooks {
    books {
      id
      title
      author
      publishedDate
    }
  }
`;

const BookRow = memo(({ book }) => (
  <li className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
    <div>
      <strong className="font-semibold text-gray-900">{book.title}</strong>
      <span className="text-gray-600"> — {book.author}</span>
    </div>
    {book.publishedDate && (
      <span className="text-xs text-gray-500">{book.publishedDate}</span>
    )}
  </li>
));

const BooksGraphQL = () => {
  const { data, loading, error, refetch, fetchMore } = useQuery(BOOKS_QUERY);

  const books = useMemo(() => data?.books || [], [data]);

  const handleLoadMore = () => {
    if (typeof fetchMore === "function") {
      fetchMore({
        variables: { offset: books.length },
      });
    }
  };

  return (
    <section
      aria-label="GraphQL Books List"
      className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm mt-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
          Books via GraphQL (Apollo Client)
        </h2>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleLoadMore}
            className="px-3 py-1.5 text-xs sm:text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 cursor-pointer transition-colors"
          >
            Load More
          </button>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-800 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 cursor-pointer transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading && (
        <p className="text-sm text-gray-600">Loading books via GraphQL...</p>
      )}

      {error && (
        <p className="text-sm text-red-600">GraphQL Error: {error.message}</p>
      )}

      {!loading && !error && books.length === 0 && (
        <p className="text-sm text-gray-600">
          No books returned from GraphQL yet.
        </p>
      )}

      {!loading && !error && books.length > 0 && (
        <ul className="divide-y divide-gray-200">
          {books.map((book) => (
            <BookRow key={book.id} book={book} />
          ))}
        </ul>
      )}
    </section>
  );
};

export default BooksGraphQL;