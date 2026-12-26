import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Per-request role sessions make this a fully dynamic portal, so the
  // static-shell (Cache Components) optimisation is intentionally off.
  cacheComponents: false,
  // Old/external links to the admission page that the institute shares.
  async redirects() {
    return [
      { source: "/admission", destination: "/admissions", permanent: true },
      { source: "/programs", destination: "/courses", permanent: true },
      { source: "/programmes", destination: "/courses", permanent: true },
      { source: "/faculty-directory", destination: "/faculty", permanent: true },
    ];
  },
  // Allow the sandbox live-preview host to load dev assets.
  allowedDevOrigins: ["*.e2b.app", "*.vercel.app"],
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
