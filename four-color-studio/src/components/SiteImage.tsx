import Image, { type ImageProps } from "next/image";

// next/image with the site's defaults, for collection backgrounds, carousel
// art and collection product cutouts (item photos use ItemPhoto, which adds a
// placeholder fallback). The source PNGs are 2-6 MB each; this serves a WebP
// at the width the slot needs.
//
// Quality: dimmed/overlaid backgrounds use the default 75. Product cutouts
// pass quality={PRODUCT_QUALITY} because they are shown crisp and unobscured.
// Both values must stay in next.config.ts images.qualities.
//
// Override URLs from the DB that aren't local paths skip optimization rather
// than needing a remotePatterns entry.
export const PRODUCT_QUALITY = 85;

export default function SiteImage({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  return <Image src={src} alt={alt} unoptimized={!src.startsWith("/")} {...props} />;
}
