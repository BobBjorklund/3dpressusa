"use client";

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
    <img
      src={heroOverride ?? `/items/${slug}-hero.png`}
      alt={alt}
      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
      onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/items/placeholder.png"; }}
    />
  );
}
