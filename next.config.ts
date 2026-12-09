import type { NextConfig } from "next";

// Static export: the app runs entirely in the browser (data lives in IndexedDB),
// so `npm run build` produces plain files in `out/` that any static host can serve.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
