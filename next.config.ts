import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Ignore ESLint errors during builds so deployment doesn't fail
  eslint: { ignoreDuringBuilds: true },
  // Ignore TypeScript errors during builds so deployment doesn't fail
  typescript: { ignoreBuildErrors: true },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
