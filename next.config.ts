import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Per-request role sessions make this a fully dynamic portal, so the
  // static-shell (Cache Components) optimisation is intentionally off.
  cacheComponents: false,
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
