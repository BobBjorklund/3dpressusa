import type { Campaign, PublicCampaign } from "./core";
import { publicPhase, toPublicCampaign } from "./core";

// SERVER ONLY. Owner-managed fundraiser campaign records.
//
// This file holds private data (the team representative's contact and
// address, agreed costs and proceeds share). Import it only from server
// components, route handlers and admin pages. Client components get
// PublicCampaign via toPublicCampaign(), which strips the private fields.
//
// How a campaign goes live: add a record here with status "draft", fill in
// everything launchProblems() checks (see core.ts), deploy, review it at
// /admin/fundraisers, then change status to "open" and deploy again. A
// campaign with any launch problem stays unavailable whatever its status.
// Set "closed" to stop orders, then "finalized" once reconciled.
//
// There is no public intake form or self-serve publisher on purpose: the
// owner approves every organizer, logo, palette, product list, price, cost,
// share and date before a link works.

const CAMPAIGNS: Campaign[] = [
  // Local preview only. Shows the campaign layout with sample data and lets
  // the Stripe test-mode checkout be exercised. Never served in production.
  {
    slug: "sample-team",
    organization: "Sample Youth Soccer Club",
    raisingFor: "new travel uniforms for the spring season",
    logo: "/brand/3dpress-usa-badge-clean-256.png",
    colors: ["Navy", "Gold", "White"],
    status: "open",
    closesAt: "2027-03-31T23:59:59-04:00",
    showItemsOrdered: true,
    devOnly: true,
    charitableSalesPromotion: true,
    agreementFiledOn: "2026-11-20",
    products: [
      {
        id: "pendant",
        name: "Team logo pendant",
        includes: "One pendant with cord",
        priceCents: 1200,
        unitCostCents: 300,
        weightG: 15,
        confirmed: true,
        benefit: { kind: "amount", cents: 540, estimate: true },
      },
      {
        id: "coaster",
        name: "Team logo coaster",
        includes: "Set of 4 coasters",
        priceCents: 2000,
        unitCostCents: 500,
        weightG: 116,
        confirmed: true,
        benefit: { kind: "amount", cents: 900, estimate: false },
      },
      {
        id: "hitch-cover",
        name: "Team logo hitch cover",
        includes: "Logo faceplate, receiver base and retaining clip",
        priceCents: 3000,
        unitCostCents: 800,
        weightG: 109,
        confirmed: true,
        benefit: { kind: "percent", percent: 44, estimate: true },
      },
      {
        id: "mini-helmet",
        name: "Team logo mini helmet",
        priceCents: null,
        unitCostCents: null,
        weightG: 60,
        confirmed: false, // not a confirmed product yet, so it is not listed
      },
    ],
    groupShipping: {
      name: "Sample Team Rep",
      email: "rep@example.com",
      line1: "1 Sample Street",
      city: "East Windsor",
      state: "NJ",
      postalCode: "08520",
    },
    terms: {
      sharePercent: 60,
      spoolCosts: [{ label: "Gold PETG spool (special order)", cents: 2199 }],
      notes: "Sample terms for local testing only.",
    },
  },
];

export function allCampaigns(): Campaign[] {
  const isProduction = process.env.NODE_ENV === "production";
  return CAMPAIGNS.filter((c) => !(c.devOnly && isProduction));
}

export function getCampaign(slug: string): Campaign | null {
  return allCampaigns().find((c) => c.slug === slug) ?? null;
}

// The campaign as the public may see it right now, or null for a 404.
export function getPublicCampaign(slug: string, now = new Date()): { campaign: Campaign; pub: PublicCampaign } | null {
  const campaign = getCampaign(slug);
  if (!campaign) return null;
  const phase = publicPhase(campaign, now, process.env.NODE_ENV === "production");
  if (!phase) return null;
  return { campaign, pub: toPublicCampaign(campaign, phase) };
}
