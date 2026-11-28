import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Item photos are large lossless PNGs from an image generator; next/image
    // (see components/ItemPhoto.tsx) re-encodes them as WebP at the size each
    // slot needs. WebP only: AVIF is a little smaller but slow to encode on a
    // cold cache and would double the stored variants.
    formats: ["image/webp"],
    // Required allowlist since Next 16. 75 for photos and backgrounds, 85
    // for collection product cutouts (SiteImage PRODUCT_QUALITY).
    qualities: [75, 85],
    // Upstream /public files are served with max-age=0, so this is how long an
    // optimized copy is reused. Keep it short: photos get replaced in place
    // under the same filename and there is no cache purge.
    minimumCacheTTL: 14400, // 4 hours
  },
  experimental: {
    // Turbopack's on-disk dev cache grew to ~45 GB in .next/dev/cache
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
