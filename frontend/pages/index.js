import Head from "next/head";
import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <Head>
        <title>Home | Next.js + Django SSR Book Catalog</title>
        <meta
          name="description"
          content="Explore our server-side rendered book library powered by Next.js and Django."
        />
      </Head>

      <section className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
          Server-Side Rendered Book Library
        </h1>
        <p className="text-gray-600 mb-6">
          Built with Next.js SSR (<code>getServerSideProps</code>), HttpOnly JWT proxy routes, and Django REST Framework.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/books"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            Browse Books (SSR)
          </Link>
          <Link
            href="/login"
            className="px-4 py-2 text-sm font-medium text-gray-800 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
          >
            Sign In
          </Link>
        </div>
      </section>
    </>
  );
}