import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* why cacheComponents is off: no use-cache consumers exist yet, and its shell prerender runs page bodies at build time, demanding db/key — return trigger: first caching need (journal "hermetic build") */
  cacheComponents: false,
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
