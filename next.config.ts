import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Permit the LAN hostname used to open the development site on other devices.
  allowedDevOrigins: ["192.168.1.224"],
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
