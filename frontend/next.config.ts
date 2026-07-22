import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the app to build even if backend is unreachable at build time
  typescript: {
    ignoreBuildErrors: false,
  },
  // Turbopack root warning fix
  turbopack: {
    root: ".",
  },
};

export default nextConfig;
