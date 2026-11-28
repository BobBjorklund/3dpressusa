import SiteImage from "@/components/SiteImage";

export default function FixedPageBackground({
  src,
  overlay = "bg-gunmetal/80",
}: {
  src: string;
  overlay?: string;
}) {
  return (
    <div className="fixed inset-0 -z-10">
      <SiteImage src={src} alt="" fill sizes="100vw" className="object-cover" />
      <div className={`absolute inset-0 ${overlay}`} />
    </div>
  );
}
