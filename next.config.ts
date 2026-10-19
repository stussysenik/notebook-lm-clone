import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* why cacheComponents is off: no use-cache consumers exist yet, and its shell prerender runs page bodies at build time, demanding db/key — return trigger: first caching need (journal "hermetic build") */
  cacheComponents: false,
  /* why tracing includes: migrate() reads ./drizzle at runtime as a string; static analysis misses it, functions deploy without the folder — journal "ship: vercel preview" */
  outputFileTracingIncludes: {
    "/": ["./drizzle/**/*"],
    "/api/chat": ["./drizzle/**/*"],
    "/api/notebooks": ["./drizzle/**/*"],
    "/api/notebooks/[id]/sources": ["./drizzle/**/*"],
    "/n/[id]": ["./drizzle/**/*"],
  },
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
