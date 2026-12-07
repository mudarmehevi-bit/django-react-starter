import Head from "next/head";
import Link from "next/link";

const getBackendUrl = () =>
  process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function getServerSideProps({ req, res, query }) {
  const cookies = req.headers.cookie || "";
  const tokenMatch = cookies.match(/(?:^|;\s*)jwt_token=([^;]+)/);
  const jwtToken = tokenMatch ? tokenMatch[1] : null;

  if (!jwtToken) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }

  const page = Number(query.page) > 0 ? Number(query.page) : 1;

  res.setHeader(
    "Cache-Control",
    "private, no-cache, no-store, must-revalidate"
  );

  try {
    const response = await fetch(`${getBackendUrl()}/api/books/?page=${page}`, {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
        Accept: "application/json",
      },
    });

    if (response.status === 401) {
      return {
        redirect: {
          destination: "/login",
          permanent: false,
        },
      };
    }

    if (!response.ok) {
      return {
        props: {
          books: [],
          page,
          totalPages: 1,
          error: `Failed to fetch books (HTTP ${response.status})`,
        },
      };
    }

    const payload = await response.json();
    const books = Array.isArray(payload) ? payload : payload.results || [];
    const totalPages = payload.total_pages || 1;

    return {
      props: {
        books,
        page,
        totalPages,
        error: null,
      },
    };
  } catch (err) {
    return {
      props: {
        books: [],
        page,
        totalPages: 1,
        error: err.message || "Unable to reach Django API",
      },
    };
  }
}

export default function BooksSSRPage({ books, page, totalPages, error }) {
  return (
    <>
      <Head>
        <title>{`Books (Page ${page}) | Next.js + Django SSR`}</title>
        <meta
          name="description"
          content="Browse our server-side rendered book collection fetched securely via Django REST API."
        />
      </Head>

      <section
        aria-label="Books List"
        className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Books Catalog (SSR)
          </h1>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
        </div>

        {error && (
          <p role="alert" className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
            {error}
          </p>
        )}

        {!error && books.length === 0 && (
          <p className="text-sm text-gray-600">
            No books available yet. Add books in Django Admin or via <code>/api/books/</code>.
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

        <div className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? (
            <Link
              href={`/books?page=${page - 1}`}
              className="px-3 py-1.5 font-medium text-gray-800 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
            >
              Previous Page
            </Link>
          ) : (
            <span />
          )}

          {page < totalPages && (
            <Link
              href={`/books?page=${page + 1}`}
              className="px-4 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              Next Page
            </Link>
          )}
        </div>
      </section>
    </>
  );
}