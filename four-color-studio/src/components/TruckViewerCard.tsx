import ItemDisplay from "./ItemDisplay";

// Framed square photo on the item detail and Base Unit pages. It used to sit
// on a blurred truck-bed background left over from the 3D viewer, but the
// photo always covers the whole frame, so that 1.6 MB image was never seen.
export default function TruckViewerCard({
  slug,
  alt,
  heroOverride,
}: {
  slug: string;
  alt: string;
  heroOverride?: string | null;
}) {
  return (
    <div className="relative overflow-hidden rounded-md border border-brushed-aluminum/25 bg-steel-panel">
      <div className="relative aspect-square">
        <ItemDisplay slug={slug} alt={alt} heroOverride={heroOverride} />
      </div>
    </div>
  );
}
