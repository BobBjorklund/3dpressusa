import Link from "next/link";
import SpecPlate from "@/components/SpecPlate";
import { getPublicCampaign } from "@/lib/fundraiser/campaigns";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ fundraiser?: string }>;
}) {
  // Fundraiser checkouts return here with ?fundraiser=<slug> so supporters
  // get a link back to the campaign page instead of the storefront.
  const { fundraiser } = await searchParams;
  const campaign = typeof fundraiser === "string" ? getPublicCampaign(fundraiser)?.pub ?? null : null;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gunmetal px-6 text-center text-white">
      <SpecPlate accent="yellow" className="flex w-full max-w-md flex-col items-center gap-6 px-8 py-10">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 ring-1 ring-emerald-500/40">
          <svg className="h-8 w-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <div>
          <h1 className="font-display text-3xl uppercase tracking-tight text-white">Order placed!</h1>
          <p className="mt-3 text-base leading-7 text-brushed-aluminum">
            Thanks for your order. You&apos;ll get a confirmation email shortly. We&apos;ll start printing as soon as it arrives.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <Link
            href={campaign ? `/fundraiser/${campaign.slug}` : "/collections"}
            className="rounded-sm bg-plate-red px-6 py-3 font-display text-sm uppercase tracking-wide text-white transition hover:bg-plate-red/85"
          >
            {campaign ? `Back to ${campaign.organization}` : "Keep Shopping"}
          </Link>
          <Link
            href="/"
            className="rounded-sm border border-brushed-aluminum/25 px-6 py-3 font-display text-sm uppercase tracking-wide text-white/80 transition hover:border-brushed-aluminum/45 hover:text-white"
          >
            Back to Home
          </Link>
        </div>

        <p className="font-mono text-xs text-brushed-aluminum/70">
          Questions?{" "}
          <a href="mailto:info@3dpressusa.com" className="text-federal-blue underline underline-offset-2 hover:text-white">
            info@3dpressusa.com
          </a>
        </p>
      </SpecPlate>
    </main>
  );
}
