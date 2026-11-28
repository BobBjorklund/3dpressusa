import Link from "next/link";
import { allCampaigns } from "@/lib/fundraiser/campaigns";
import { formatBenefit, formatCents, launchProblems, publicPhase, referenceUnitBenefitCents, type Campaign } from "@/lib/fundraiser/core";
import { getCampaignTotals } from "@/lib/fundraiser/stripe-totals";

// Owner view of every fundraiser campaign: launch readiness, the private
// group-shipping contact, agreed terms, and live reconciliation numbers from
// Stripe (see lib/fundraiser/stripe-totals.ts). Gated by admin/layout.tsx.
// Campaign records are edited in lib/fundraiser/campaigns.ts.
export const dynamic = "force-dynamic";

export default async function AdminFundraisersPage() {
  const campaigns = allCampaigns();
  return (
    <main className="px-6 py-10 md:px-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="font-display text-3xl uppercase text-white">Fundraisers</h1>
        <p className="mt-2 text-sm text-brushed-aluminum">
          Campaigns are set up in <code className="font-mono text-xs">src/lib/fundraiser/campaigns.ts</code>. A campaign with any
          launch problem stays unavailable to the public whatever its status.
        </p>
        <div className="mt-6 flex flex-col gap-6">
          {campaigns.length === 0 && <p className="text-brushed-aluminum">No campaigns yet.</p>}
          {campaigns.map((c) => (
            <CampaignPanel key={c.slug} campaign={c} />
          ))}
        </div>
      </div>
    </main>
  );
}

async function CampaignPanel({ campaign: c }: { campaign: Campaign }) {
  const problems = launchProblems(c);
  const phase = publicPhase(c, new Date(), process.env.NODE_ENV === "production");
  const totals = await getCampaignTotals(c);
  const g = c.groupShipping;

  return (
    <section className="rounded-sm border border-brushed-aluminum/25 bg-steel-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl uppercase text-white">{c.organization}</h2>
          <div className="font-mono text-xs text-brushed-aluminum">
            /fundraiser/{c.slug} · status {c.status} · public {phase ?? "unavailable (404)"}
            {c.devOnly && " · sample, dev only"}
          </div>
        </div>
        {phase && (
          <Link href={`/fundraiser/${c.slug}`} className="font-mono text-xs uppercase text-federal-blue hover:text-white">
            View public page →
          </Link>
        )}
      </div>

      {problems.length > 0 && (
        <div className="mt-4 rounded-sm border border-plate-red/40 bg-plate-red/10 p-3 text-sm text-white">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-plate-red">Launch problems</div>
          <ul className="list-disc pl-5">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Box title="Group shipment (private)">
          <div>{g.name}</div>
          <div className="text-brushed-aluminum">{g.email}{g.phone ? ` · ${g.phone}` : ""}</div>
          <div className="text-brushed-aluminum">{g.line1}</div>
          {g.line2 && <div className="text-brushed-aluminum">{g.line2}</div>}
          <div className="text-brushed-aluminum">{g.city}, {g.state} {g.postalCode}</div>
        </Box>
        <Box title="Agreed terms (private)">
          <div>Organization share: {c.terms.sharePercent == null ? "not set" : `${c.terms.sharePercent}%`}</div>
          <div>
            NJ charitable sales promotion: {c.charitableSalesPromotion ? `yes · agreement filed ${c.agreementFiledOn ?? "— not recorded"}` : "no"}
          </div>
          {c.terms.spoolCosts.map((s) => (
            <div key={s.label} className="text-brushed-aluminum">{s.label}: {formatCents(s.cents)}</div>
          ))}
          {c.terms.notes && <div className="mt-1 text-brushed-aluminum">{c.terms.notes}</div>}
          <table className="mt-2 w-full text-xs">
            <tbody>
              {c.products.map((p) => (
                <tr key={p.id} className="border-t border-brushed-aluminum/15">
                  <td className="py-1">{p.name}{p.confirmed ? "" : " (not confirmed)"}</td>
                  <td className="py-1 text-right font-mono">{p.priceCents == null ? "no price" : formatCents(p.priceCents)}</td>
                  <td className="py-1 text-right font-mono text-brushed-aluminum">cost {p.unitCostCents == null ? "—" : formatCents(p.unitCostCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-brushed-aluminum">Per-item benefit shown to buyers</div>
          <table className="mt-1 w-full text-xs">
            <tbody>
              {c.products.filter((p) => p.confirmed).map((p) => {
                const ref = referenceUnitBenefitCents(p, c.terms.sharePercent);
                return (
                  <tr key={p.id} className="border-t border-brushed-aluminum/15">
                    <td className="py-1">{p.name}</td>
                    <td className="py-1 text-hazard-yellow">{p.benefit ? formatBenefit(p.benefit, c.organization) : "none set"}</td>
                    <td className="py-1 text-right font-mono text-brushed-aluminum">{ref == null ? "" : `ref ${formatCents(ref)}`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-1 text-[11px] text-brushed-aluminum">
            Ref is the share of price minus unit cost, before spool costs. It is only a starting point. Buyers see the figure you enter.
          </p>
        </Box>
      </div>

      <Box title="Reconciliation (live from Stripe)" className="mt-4">
        {totals.ok ? (
          <>
            <table className="w-full font-mono text-xs">
              <tbody>
                <Row label="Paid orders counted" value={String(totals.totals.orders)} />
                <Row label="Group pickup / ship to buyer" value={`${totals.totals.groupOrders} / ${totals.totals.directOrders}`} />
                <Row label="Items ordered" value={String(totals.totals.itemsOrdered)} />
                <Row label="Merchandise (net of refunds, excl. tax + shipping)" value={formatCents(totals.totals.merchandiseCents)} />
                <Row label="Item costs" value={`− ${formatCents(totals.totals.itemCostCents)}`} />
                <Row label="Spool costs" value={`− ${formatCents(totals.totals.spoolCostCents)}`} />
                <Row label="Proceeds" value={formatCents(totals.totals.proceedsCents)} />
                <Row label={`Organization share (${c.terms.sharePercent ?? 0}%, rounded down)`} value={formatCents(totals.totals.organizationCents)} strong />
              </tbody>
            </table>
            {totals.payments.length > 0 && (
              <details className="mt-3">
                <summary className="cursor-pointer font-mono text-xs text-brushed-aluminum">Payments ({totals.payments.length})</summary>
                <table className="mt-2 w-full font-mono text-[11px]">
                  <tbody>
                    {totals.payments.map((p) => (
                      <tr key={p.paymentIntentId} className="border-t border-brushed-aluminum/15">
                        <td className="py-1">{new Date(p.created * 1000).toLocaleString()}</td>
                        <td className="py-1">{p.fulfillment}</td>
                        <td className="py-1">{p.lines.map((l) => `${l.quantity}× ${l.productId}`).join(", ")}</td>
                        <td className="py-1 text-right">{formatCents(p.merchCents)}</td>
                        <td className="py-1 text-right text-plate-red">{p.refundedCents > 0 ? `refunded ${formatCents(p.refundedCents)}` : ""}</td>
                        <td className="py-1 text-right text-brushed-aluminum">{p.paymentIntentId}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            )}
            <p className="mt-2 text-[11px] text-brushed-aluminum">Stripe search can lag about a minute behind new payments and refunds.</p>
          </>
        ) : (
          <p className="text-sm text-plate-red">Couldn&apos;t load totals from Stripe.</p>
        )}
      </Box>
    </section>
  );
}

function Box({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-sm border border-brushed-aluminum/15 p-3 text-sm text-white ${className}`}>
      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-brushed-aluminum">{title}</div>
      {children}
    </div>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <tr className="border-t border-brushed-aluminum/15">
      <td className={`py-1 ${strong ? "text-white" : "text-brushed-aluminum"}`}>{label}</td>
      <td className={`py-1 text-right ${strong ? "font-semibold text-hazard-yellow" : "text-white"}`}>{value}</td>
    </tr>
  );
}
