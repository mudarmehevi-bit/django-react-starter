import { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import BookList from "../../components/BookList";
import LanguageSelector from "../../components/LanguageSelector";
import { getJwtToken, clearJwtToken } from "../../utils/auth";
import { API_BASE, BOOKS_CACHE_NAME } from "../../utils/config";
import { csrfFetch, getCsrfToken } from "../../utils/csrf";
import { getActiveLanguage, useTranslation } from "../../utils/i18n";

let booksCachePromise = null;

async function getBooksCache() {
  if (typeof window === "undefined" || typeof caches === "undefined") {
    return null;
  }
  if (!booksCachePromise) {
    booksCachePromise = caches.open(BOOKS_CACHE_NAME).catch(() => {
      booksCachePromise = null;
      return null;
    });
  }
  return booksCachePromise;
}

export default function BooksPage() {
  const router = useRouter();
  const { t, language } = useTranslation();

  const rawPage = Number(router.query?.page);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const [books, setBooks] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [publishedDate, setPublishedDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [isOffline, setIsOffline] = useState(false);

  const loadBooks = useCallback(async () => {
    if (!router.isReady) {
      return;
    }

    const token = getJwtToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    setError(null);

    const endpoint = `${API_BASE}/api/books/?page=${page}`;
    const offlineNow = typeof navigator !== "undefined" && !navigator.onLine;
    setIsOffline(offlineNow);

    try {
      const cache = await getBooksCache();

      if (offlineNow && cache) {
        const cachedResp = await cache.match(endpoint);
        if (cachedResp) {
          const cachedData = await cachedResp.json().catch(() => null);
          const list = Array.isArray(cachedData) ? cachedData : cachedData?.results || [];
          setBooks(list);
          setTotalPages(cachedData?.total_pages || 1);
          return;
        }
      }

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (response.status === 401) {
        clearJwtToken();
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch books (HTTP ${response.status})`);
      }

      const payload = await response.json();
      const list = Array.isArray(payload) ? payload : payload.results || [];
      const pages = payload.total_pages || 1;

      setBooks(list);
      setTotalPages(pages);

      if (cache) {
        await cache
          .put(
            endpoint,
            new Response(JSON.stringify(payload), {
              headers: { "Content-Type": "application/json" },
            })
          )
          .catch(() => {});
      }
    } catch (err) {
      setError(err.message || "Unable to reach Django API");
    } finally {
      setLoading(false);
    }
  }, [router, router.isReady, page]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const updateOnlineStatus = () => {
      setIsOffline(!navigator.onLine);
    };

    updateOnlineStatus();
    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);

    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
    };
  }, []);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (isOffline) {
      setActionError("You are currently offline. Reconnect to add new books.");
      return;
    }

    setSubmitting(true);
    setActionError(null);
    setActionSuccess(null);

    const token = getJwtToken();
    const csrfToken = getCsrfToken();
    const activeLang = getActiveLanguage() || language || "en";

    try {
      const res = await csrfFetch(`${API_BASE}/api/books/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": activeLang,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(csrfToken ? { "X-CSRFToken": csrfToken } : {}),
        },
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          ...(publishedDate ? { published_date: publishedDate } : {}),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || `Failed to create book (HTTP ${res.status})`);
      }

      setBooks((prev) => [data, ...prev]);
      setTitle("");
      setAuthor("");
      setPublishedDate("");
      setActionSuccess("Book added.");
      await loadBooks();
    } catch (err) {
      setActionError(err.message || "Error creating book");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>{`${t("books.title")} (${page}) | Next.js + Django`}</title>
        <meta
          name="description"
          content="Browse and manage our book collection with offline CacheFirst support and i18n."
        />
      </Head>

      <div className="flex justify-end mb-4">
        <LanguageSelector />
      </div>

      {isOffline && (
        <div
          role="status"
          className="mb-4 p-3.5 text-sm font-medium text-amber-900 bg-amber-50 border border-amber-300 rounded-md"
        >
          Offline Mode: Showing cached books list from local storage/cache. Some actions requiring the server are paused until you reconnect.
        </div>
      )}

      <section
        aria-label="Add Book"
        className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm mb-6"
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-3">{t("books.addHeading")}</h2>

        {actionError && (
          <p role="alert" className="mb-3 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
            {actionError}
          </p>
        )}
        {actionSuccess && (
          <p role="status" className="mb-3 p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-md">
            {actionSuccess}
          </p>
        )}

        <form onSubmit={handleAddBook} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder={t("books.titlePlaceholder")}
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
          <input
            type="text"
            placeholder={t("books.authorPlaceholder")}
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={publishedDate}
              onChange={(e) => setPublishedDate(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
            />
            <button
              type="submit"
              disabled={submitting || isOffline}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
            >
              {submitting ? t("books.saving") : t("books.addButton")}
            </button>
          </div>
        </form>
      </section>

      <section
        aria-label="Books List"
        className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            {t("books.title")}
          </h1>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
        </div>

        {error && !isOffline && (
          <p role="alert" className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-sm text-gray-600">Loading books...</p>
        ) : (
          <BookList books={books} />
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
