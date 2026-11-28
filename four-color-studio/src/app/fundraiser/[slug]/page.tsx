import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import ContentCard from "@/components/ContentCard";
import EyebrowBadge from "@/components/EyebrowBadge";
import SpecPlate from "@/components/SpecPlate";
import FundraiserOrderForm from "@/components/FundraiserOrderForm";
import { getPublicCampaign } from "@/lib/fundraiser/campaigns";
import { formatBenefit, formatCents } from "@/lib/fundraiser/core";
import { getCampaignTotals } from "@/lib/fundraiser/stripe-totals";

// Public campaign storefront. Draft, not-yet-open, misconfigured and unknown
// slugs all 404 (see publicPhase in lib/fundraiser/core.ts). Closed and
// finalized campaigns stay up with their totals and purchasing disabled.
// Rendered per request so totals and the order deadline are always current.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const found = getPublicCampaign(slug);
  if (!found) return { title: "Fundraiser unavailable | 3DPress USA" };
  return {
    title: `Support ${found.pub.organization} | 3DPress USA`,
    description: `Order team gear to support ${found.pub.organization}: ${found.pub.raisingFor}.`,
  };
}

function formatDeadline(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    timeZone: "America/New_York",
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export default async function FundraiserCampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = getPublicCampaign(slug);
  if (!found) notFound();
  const { campaign, pub } = found;

  const totalsResult = await getCampaignTotals(campaign);
  const org = pub.organization;
  const raisedLabel = pub.phase === "finalized" ? `Raised for ${org}` : `Estimated raised for ${org}`;

  return (
    <main className="relative min-h-screen text-white">
      <div className="fixed inset-0 -z-10 bg-gunmetal" />

      <div className="mx-auto max-w-7xl px-6 pt-8 md:px-8">
        <Breadcrumb crumbs={[{ label: "Fundraisers", href: "/fundraiser" }, { label: org }]} />
      </div>

      {pub.sample && (
        <div className="mx-auto mt-4 max-w-7xl px-6 md:px-8">
          <div className="rounded-sm border border-hazard-yellow/40 bg-hazard-yellow/10 px-4 py-2 font-mono text-xs text-hazard-yellow">
            Sample campaign · local preview only · not shown in production
          </div>
        </div>
      )}

      {/* Header */}
      <section className="mx-auto max-w-7xl px-6 py-10 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          {pub.logo && (
            <div className="flex h-28 w-28 flex-shrink-0 items-center justify-center rounded-md border border-brushed-aluminum/25 bg-white p-3 md:h-36 md:w-36">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pub.logo} alt={`${org} logo`} className="max-h-full max-w-full object-contain" />
            </div>
          )}
          <div className="flex flex-col gap-3">
            <EyebrowBadge>Team Fundraiser</EyebrowBadge>
            <h1 className="font-display text-4xl uppercase tracking-tight md:text-5xl">Support {org}</h1>
            <p className="text-lg leading-7 text-brushed-aluminum">Raising money for {pub.raisingFor}.</p>
            {pub.phase === "open" && pub.closesAt && (
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-hazard-yellow">
                Order by {formatDeadline(pub.closesAt)}
              </p>
            )}
            {pub.phase !== "open" && (
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-brushed-aluminum">
                {pub.phase === "finalized" ? "This fundraiser has ended. Thank you for your support!" : "Ordering is closed for this fundraiser."}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Totals */}
      <section className="mx-auto max-w-7xl px-6 pb-10 md:px-8">
        <SpecPlate accent="blue" className="px-6 py-7">
          {totalsResult.ok ? (
            <div className={`grid gap-6 ${pub.showItemsOrdered ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
              <Stat label="Merchandise purchased" value={formatCents(totalsResult.totals.merchandiseCents)} />
              {pub.showItemsOrdered && (
                <Stat label="Items ordered" value={totalsResult.totals.itemsOrdered.toLocaleString("en-US")} />
              )}
              <Stat label={raisedLabel} value={formatCents(totalsResult.totals.organizationCents)} highlight />
            </div>
          ) : (
            <p className="text-sm text-brushed-aluminum">Totals are unavailable right now. Please check back shortly.</p>
          )}
          <p className="mt-5 font-mono text-[11px] text-brushed-aluminum/80">
            Totals reflect paid merchandise orders and update as payments and refunds are processed.
          </p>
        </SpecPlate>
      </section>

      {/* Products and order */}
      <section className="mx-auto max-w-7xl px-6 pb-16 md:px-8">
        {pub.phase === "open" ? (
          <FundraiserOrderForm campaign={pub} />
        ) : (
          <ContentCard>
            <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-brushed-aluminum">Fundraiser gear</div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pub.products.map((p) => (
                <li key={p.id} className="rounded-sm border border-brushed-aluminum/15 p-3 text-sm">
                  <div className="font-semibold text-white">{p.name}</div>
                  {p.includes && <div className="text-xs text-brushed-aluminum">{p.includes}</div>}
                  <div className="mt-1 font-mono text-white/70">{formatCents(p.priceCents)}</div>
                  {p.benefit && <div className="mt-1 text-xs text-hazard-yellow">{formatBenefit(p.benefit, org)}</div>}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-brushed-aluminum">Purchasing is closed for this fundraiser.</p>
          </ContentCard>
        )}
      </section>
    </main>
  );
}

function Stat({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-brushed-aluminum">{label}</div>
      <div className={`mt-1 font-display text-3xl tracking-tight md:text-4xl ${highlight ? "text-hazard-yellow" : "text-white"}`}>{value}</div>
    </div>
  );
}
