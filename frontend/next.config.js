/** @type {import('next').NextConfig} */
const { GenerateSW } = require("workbox-webpack-plugin");

const nextConfig = {
  reactStrictMode: true,
  output: "export",
  distDir: "build",
  images: {
    unoptimized: true,
  },
  webpack(config, { isServer, dev }) {
    if (!isServer && !dev) {
      config.plugins.push(
        new GenerateSW({
          clientsClaim: true,
          skipWaiting: true,
          runtimeCaching: [
            {
              urlPattern: /\/api\/books\/.*/,
              handler: "CacheFirst",
              options: {
                cacheName: "books-api-cache-first",
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 86400,
                },
              },
            },
          ],
        })
      );
    }
    return config;
  },
};

module.exports = nextConfig;
