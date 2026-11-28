"use client";

import { useState } from "react";
import Image from "next/image";

const PLACEHOLDER = "/items/placeholder.png";

// Every storefront item photo goes through here. The source PNGs in
// /public/items are 1254px lossless files of up to ~4 MB (they come from an
// image generator and stay that way), so we never send them as-is: next/image
// serves a WebP resized to the slot the photo actually occupies, which is
// usually 50-200 KB. `sizes` must describe that slot or the browser will pick
// a needlessly large width.
//
// Fills its parent, which must be positioned (relative/absolute) and sized.
// Falls back to the placeholder if the item has no photo yet. Remote
// heroOverride URLs (anything not starting with "/") skip optimization
// rather than needing a remotePatterns entry in next.config.ts.
//
// Optimized copies are cached for next.config.ts images.minimumCacheTTL, so a
// photo replaced under the same filename can take up to that long to show.
export default function ItemPhoto({
  src,
  alt,
  sizes,
  className = "",
  style,
  preload = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  style?: React.CSSProperties;
  preload?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const current = failedSrc === src ? PLACEHOLDER : src;

  return (
    <Image
      src={current}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      unoptimized={!current.startsWith("/")}
      className={className}
      style={style}
      onError={() => {
        if (current !== PLACEHOLDER) setFailedSrc(src);
      }}
    />
  );
}
