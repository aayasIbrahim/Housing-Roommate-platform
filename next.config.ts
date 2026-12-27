import type { NextConfig } from "next";

// apiClient calls same-origin "/api/v1/*" (so the backend's httpOnly auth
// cookies stay first-party); this rewrite proxies those calls to Express.
// Set BACKEND_URL in .env.local for a non-local backend (no trailing slash).
const backendUrl = (process.env.BACKEND_URL ?? "http://localhost:5000").replace(
  /\/$/,
  "",
);

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl}/api/v1/:path*`,
      },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
