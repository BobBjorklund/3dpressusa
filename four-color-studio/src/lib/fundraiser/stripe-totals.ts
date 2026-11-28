import Stripe from "stripe";
import type { Campaign, CampaignTotals, Fulfillment, PaidOrder } from "./core";
import { computeTotals, decodeLines } from "./core";

// SERVER ONLY. Campaign totals are derived from Stripe itself, not from a
// counter we increment in the webhook. Each fundraiser checkout tags its
// PaymentIntent with the metadata keys below, and the totals are recomputed
// from the succeeded PaymentIntents and their refunds every time. That makes
// webhook retries and replays harmless (nothing is counted twice), refunds
// show up as soon as Stripe records them, and canceled or unpaid checkouts
// never count because their PaymentIntent never succeeds.
//
// Stripe's search index is eventually consistent, so a brand-new payment or
// refund can take about a minute to appear. The public caption already says
// totals update as payments and refunds are processed.

export const META = {
  campaign: "fundraiser",
  fulfillment: "fr_fulfillment",
  merchCents: "fr_merch_cents",
  lines: "fr_lines",
} as const;

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  apiVersion: "2026-03-25.dahlia" as any,
});

export type FundraiserPayment = PaidOrder & {
  paymentIntentId: string;
  created: number;
};

export async function listCampaignPayments(slug: string): Promise<FundraiserPayment[]> {
  // Slugs are validated to [a-z0-9-] by launchProblems, so they are safe to
  // embed in the search query.
  if (!/^[a-z0-9-]+$/.test(slug)) return [];
  const out: FundraiserPayment[] = [];
  const results = stripe.paymentIntents.search({
    query: `metadata['${META.campaign}']:'${slug}' AND status:'succeeded'`,
    limit: 100,
    expand: ["data.latest_charge"],
  });
  for await (const pi of results) {
    const md = pi.metadata ?? {};
    const charge = typeof pi.latest_charge === "object" ? pi.latest_charge : null;
    const merchCents = Number(md[META.merchCents]);
    if (!Number.isInteger(merchCents)) continue; // not one of ours
    out.push({
      paymentIntentId: pi.id,
      created: pi.created,
      merchCents,
      amountCents: pi.amount_received || pi.amount,
      refundedCents: charge?.amount_refunded ?? 0,
      lines: decodeLines(md[META.lines]),
      fulfillment: (md[META.fulfillment] === "direct" ? "direct" : "group") as Fulfillment,
    });
  }
  return out;
}

export type TotalsResult = { ok: true; totals: CampaignTotals; payments: FundraiserPayment[] } | { ok: false };

export async function getCampaignTotals(campaign: Campaign): Promise<TotalsResult> {
  try {
    const payments = await listCampaignPayments(campaign.slug);
    const unitCosts = Object.fromEntries(campaign.products.map((p) => [p.id, p.unitCostCents ?? 0]));
    return { ok: true, totals: computeTotals(payments, unitCosts, campaign.terms), payments };
  } catch (err) {
    console.error(`[fundraiser] totals failed for ${campaign.slug}:`, err);
    return { ok: false };
  }
}
