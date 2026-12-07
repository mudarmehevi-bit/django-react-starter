import Head from "next/head";
import Link from "next/link";
import { AuthProvider, useAuth } from "../context/AuthContext";
import "../styles/globals.css";

function Layout({ children }) {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Head>
        <title>Book Catalog | Next.js + Django SSR</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-lg sm:text-xl font-bold text-gray-900">
              Next.js + Django SSR
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/books" className="text-blue-600 hover:underline">
                Books
              </Link>
              {!isAuthenticated && (
                <Link href="/login" className="text-blue-600 hover:underline">
                  Login
                </Link>
              )}
            </nav>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-gray-700">
                Signed in as <strong>{user?.username || "User"}</strong>
              </span>
              <button
                type="button"
                onClick={logout}
                className="px-3 py-1.5 font-medium text-gray-800 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}

export default function MyApp({ Component, pageProps }) {
  return (
    <AuthProvider>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </AuthProvider>
  );
}