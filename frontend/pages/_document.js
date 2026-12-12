import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "React & Next.js + Django REST Library",
    description: "Server-side rendered book catalog powered by Next.js and Django REST Framework.",
    applicationCategory: "EducationalApplication",
  };

  return (
    <Html lang="en">
      <Head>
        <meta charSet="utf-8" />
        <meta
          name="description"
          content="Server-side rendered book catalog powered by Next.js, JWT authentication, and Django REST Framework."
        />
        <meta property="og:title" content="Book Catalog | Next.js + Django SSR" />
        <meta
          property="og:description"
          content="Browse and manage books with Next.js SSR and secure Django JWT authentication."
        />
        <meta property="og:type" content="website" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#2563eb" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>
      <body className="bg-gray-50 text-gray-900 antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}