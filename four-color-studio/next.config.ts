import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Turbopack's on-disk dev cache grew to ~45 GB in .next/dev/cache
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
