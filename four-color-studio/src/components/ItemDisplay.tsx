"use client";

import ItemPhoto from "@/components/ItemPhoto";

const DETAIL_PHOTO_SIZES = "(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw";

export default function ItemDisplay({
  slug,
  alt,
  heroOverride,
}: {
  slug: string;
  alt: string;
  heroOverride?: string | null;
}) {
  return (
    <ItemPhoto
      src={heroOverride ?? `/items/${slug}-hero.png`}
      alt={alt}
      sizes={DETAIL_PHOTO_SIZES}
      preload
      className="object-cover transition duration-500 group-hover:scale-[1.05]"
    />
  );
}
