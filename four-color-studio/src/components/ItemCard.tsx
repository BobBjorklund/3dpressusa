import Link from "next/link";
import { formatCapTierLine, formatCoasterLine } from "@/lib/storefront/pricing-config";
import SpecPlate from "@/components/SpecPlate";
import ItemPhoto from "@/components/ItemPhoto";

type Item = {
  slug: string;
  name: string;
  description?: string | null;
  heroOverride?: string | null;
  highDetailAvailable: boolean;
};

export default function ItemCard({
  item,
  collectionSlug,
  schemeName,
}: {
  item: Item;
  collectionSlug: string;
  schemeName: string;
}) {
  // Delegates to the shared formatter so this always matches checkout pricing.
  const capTierLine = formatCapTierLine(schemeName);
  const coasterLine = formatCoasterLine(schemeName);

  const imgSrc = item.heroOverride ?? `/items/${item.slug}-hero.png`;

  return (
    <Link href={`/collections/${collectionSlug}/${item.slug}`} className="group block">
      <SpecPlate className="transition group-hover:border-brushed-aluminum/45">
        {/* Plate margin above the photo so the top bolts sit on real plate, not the artwork */}
        <div className="px-3 pt-9">
          <div className="relative aspect-square overflow-hidden rounded-sm bg-steel-panel">
            <ItemPhoto
              src={imgSrc}
              alt={item.name}
              sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-500 group-hover:scale-[1.05]"
            />
          </div>
        </div>
        <div className="px-5 pb-6 pt-4">
          <h3 className="text-center font-display text-lg uppercase leading-tight text-plate-ink">{item.name}</h3>
          {item.description && (
            <p className="mt-1 text-center text-sm text-brushed-aluminum line-clamp-2">{item.description}</p>
          )}
          <div className="mt-3 text-center font-mono text-xs text-hazard-yellow">
            <div>
              {capTierLine}
              {item.highDetailAvailable && (
                <span className="ml-1 text-brushed-aluminum/60">· HD +$1</span>
              )}
            </div>
            <div className="mt-0.5">{coasterLine}</div>
          </div>
        </div>
      </SpecPlate>
    </Link>
  );
}
