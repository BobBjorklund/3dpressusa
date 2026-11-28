import { groundAdvantageCents, PACKAGING_G } from "@/lib/storefront/shipping";

// Pure fundraiser logic shared by the campaign page (client), the fundraiser
// checkout route, the public totals and the admin reconciliation view.
// Nothing in here touches Stripe, the DB or the private campaign records, so
// it is safe to import from client components and easy to unit-test
// (core.test.ts). All money is integer cents.

export type CampaignStatus = "draft" | "open" | "closed" | "finalized";
export type Fulfillment = "group" | "direct";

// The amount of each purchase that benefits the organization, as agreed with
// the owner and shown next to the product. For campaigns that qualify as New
// Jersey charitable sales promotions, advertisements must state a per-unit
// dollar amount or percentage, or a reasonable estimate when the actual
// amount cannot yet be determined (N.J.S.A. 45:17A-29; see the sprint notes).
export type UnitBenefit =
  | { kind: "amount"; cents: number; estimate: boolean }
  | { kind: "percent"; percent: number; estimate: boolean };

export type FundraiserProduct = {
  id: string;                    // stable within the campaign, e.g. "pendant"
  name: string;                  // "Team logo pendant"
  description?: string;
  includes?: string;             // pack size / what's included, e.g. "Set of 4"
  image?: string;                // public path; placeholder shown when absent
  priceCents: number | null;     // owner-approved price; null keeps the campaign in draft
  unitCostCents: number | null;  // agreed operating cost per unit; null keeps it in draft
  weightG: number;               // shipped weight per unit, for direct shipping quotes
  confirmed: boolean;            // only confirmed products are sold on a live campaign
  benefit?: UnitBenefit;         // owner-entered; required on charitable sales promotions
};

export type GroupShipping = {
  name: string;
  email: string;
  phone?: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
};

export type ProceedsTerms = {
  sharePercent: number | null;   // organization's share of positive proceeds; must be > 50
  spoolCosts: { label: string; cents: number }[]; // special-order spools at actual cost, recorded once
  notes?: string;                // anything else agreed with the organizer
};

export type Campaign = {
  slug: string;
  organization: string;          // approved display name
  raisingFor: string;            // "new uniforms for the spring season"
  logo?: string;                 // approved logo, public path
  colors: string[];              // approved print colors (max 3), names or hex
  status: CampaignStatus;
  opensAt?: string;              // ISO; before this the link stays unavailable
  closesAt?: string;             // ISO order deadline; purchasing stops after it
  showItemsOrdered: boolean;
  products: FundraiserProduct[];
  // Owner marks campaigns that qualify as NJ charitable sales promotions.
  // Every confirmed product then needs a benefit, and the date the
  // organization's written agreement was filed must be recorded, before the
  // campaign can go live. Other campaigns may still show a benefit.
  charitableSalesPromotion?: boolean;
  agreementFiledOn?: string;     // ISO date; PRIVATE, admin only
  groupShipping: GroupShipping;  // PRIVATE: never sent to the browser
  terms: ProceedsTerms;          // PRIVATE: shown only in admin
  devOnly?: boolean;             // sample data, served only outside production
};

// What the public page and client components receive. Deliberately leaves
// out groupShipping, terms and costs.
export type PublicProduct = Pick<FundraiserProduct, "id" | "name" | "description" | "includes" | "image" | "weightG" | "benefit"> & {
  priceCents: number;
};
export type PublicCampaign = {
  slug: string;
  organization: string;
  raisingFor: string;
  logo?: string;
  colors: string[];
  closesAt?: string;
  showItemsOrdered: boolean;
  products: PublicProduct[];
  phase: "open" | "closed" | "finalized";
  sample: boolean;
};

export const MAX_QTY_PER_PRODUCT = 50;

// Everything that has to be true before a campaign may go live. A campaign
// with any problem is treated as a draft no matter what its status says.
export function launchProblems(c: Campaign): string[] {
  const problems: string[] = [];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.slug)) problems.push("Slug must be lowercase letters, numbers and dashes");
  if (!c.organization.trim()) problems.push("Organization name is missing");
  if (!c.raisingFor.trim()) problems.push("What the group is raising money for is missing");
  if (!c.logo) problems.push("No approved logo");
  if (c.colors.length === 0 || c.colors.length > 3) problems.push("Needs one to three approved colors");
  const live = c.products.filter((p) => p.confirmed);
  if (live.length === 0) problems.push("No confirmed products");
  const ids = new Set<string>();
  for (const p of c.products) {
    if (ids.has(p.id)) problems.push(`Duplicate product id "${p.id}"`);
    ids.add(p.id);
  }
  for (const p of live) {
    if (p.priceCents == null || !Number.isInteger(p.priceCents) || p.priceCents <= 0) problems.push(`${p.name}: no agreed price`);
    if (p.unitCostCents == null || !Number.isInteger(p.unitCostCents) || p.unitCostCents < 0) problems.push(`${p.name}: no agreed unit cost`);
    if (!(p.weightG > 0)) problems.push(`${p.name}: no shipping weight`);
    if (p.benefit) {
      const b = p.benefit;
      if (b.kind === "amount") {
        if (!Number.isInteger(b.cents) || b.cents <= 0) problems.push(`${p.name}: benefit amount must be whole cents above zero`);
        else if (p.priceCents != null && b.cents > p.priceCents) problems.push(`${p.name}: benefit is more than the price`);
      } else if (!(b.percent > 0 && b.percent <= 100)) {
        problems.push(`${p.name}: benefit percent must be above 0 and at most 100`);
      }
    } else if (c.charitableSalesPromotion) {
      problems.push(`${p.name}: charitable sales promotion needs a per-item benefit or estimate`);
    }
  }
  if (c.charitableSalesPromotion) {
    if (!c.agreementFiledOn) problems.push("Charitable sales promotion: date the written agreement was filed is missing");
    else if (Number.isNaN(Date.parse(c.agreementFiledOn))) problems.push("agreementFiledOn is not a valid date");
  }
  const s = c.terms.sharePercent;
  if (s == null) problems.push("Organization share is not set");
  else if (!(s > 50 && s <= 100)) problems.push("Organization share must be more than 50% and at most 100%");
  for (const sp of c.terms.spoolCosts) {
    if (!Number.isInteger(sp.cents) || sp.cents < 0) problems.push(`Spool "${sp.label}" cost must be whole cents`);
  }
  const g = c.groupShipping;
  if (!g.name || !g.email || !g.line1 || !g.city || !g.state || !g.postalCode) problems.push("Group shipping contact or address is incomplete");
  if (c.opensAt && Number.isNaN(Date.parse(c.opensAt))) problems.push("opensAt is not a valid date");
  if (c.closesAt && Number.isNaN(Date.parse(c.closesAt))) problems.push("closesAt is not a valid date");
  return problems;
}

// Public phase of a campaign at `now`, or null when the link must 404
// (draft, not yet open, has launch problems, or dev-only sample in prod).
export function publicPhase(c: Campaign, now: Date, isProduction: boolean): PublicCampaign["phase"] | null {
  if (c.devOnly && isProduction) return null;
  if (c.status === "draft") return null;
  if (launchProblems(c).length > 0) return null;
  if (c.opensAt && now < new Date(c.opensAt)) return null;
  if (c.status === "finalized") return "finalized";
  if (c.status === "closed") return "closed";
  if (c.closesAt && now >= new Date(c.closesAt)) return "closed";
  return "open";
}

export function toPublicCampaign(c: Campaign, phase: PublicCampaign["phase"]): PublicCampaign {
  return {
    slug: c.slug,
    organization: c.organization,
    raisingFor: c.raisingFor,
    logo: c.logo,
    colors: c.colors,
    closesAt: c.closesAt,
    showItemsOrdered: c.showItemsOrdered,
    phase,
    sample: !!c.devOnly,
    products: c.products
      .filter((p) => p.confirmed)
      .map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        includes: p.includes,
        image: p.image,
        weightG: p.weightG,
        priceCents: p.priceCents as number, // guaranteed by launchProblems
        ...(p.benefit ? { benefit: p.benefit } : {}),
      })),
  };
}

// The sentence shown with a product, e.g. "An estimated $5.40 of each
// purchase benefits Hawks U12." Also sent as the Stripe line description.
export function formatBenefit(benefit: UnitBenefit, organization: string): string {
  const amount = benefit.kind === "amount" ? formatCents(benefit.cents) : `${benefit.percent}%`;
  const subject = benefit.kind === "amount" ? `${amount} of each purchase` : `${amount} of each purchase price`;
  return benefit.estimate
    ? `An estimated ${subject} benefits ${organization}.`
    : `${subject.charAt(0).toUpperCase()}${subject.slice(1)} benefits ${organization}.`;
}

// Reference figure for the owner when choosing an estimate: the share of the
// per-unit margin before any one-time spool costs, rounded down. Shown in
// admin only; the public figure is always what the owner entered.
export function referenceUnitBenefitCents(p: Pick<FundraiserProduct, "priceCents" | "unitCostCents">, sharePercent: number | null): number | null {
  if (p.priceCents == null || p.unitCostCents == null || sharePercent == null) return null;
  return Math.floor((Math.max(0, p.priceCents - p.unitCostCents) * sharePercent) / 100);
}

export type OrderLine = { productId: string; quantity: number };
export type PricedLine = { product: PublicProduct; quantity: number; lineCents: number };

// Validates requested lines against the campaign's sellable products and
// prices them from the server-side record. Client prices are never used.
export function priceOrder(
  products: PublicProduct[],
  lines: unknown,
): { ok: true; lines: PricedLine[]; merchCents: number; items: number } | { ok: false; error: string } {
  if (!Array.isArray(lines) || lines.length === 0) return { ok: false, error: "Choose at least one item" };
  const byId = new Map(products.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const priced: PricedLine[] = [];
  for (const raw of lines) {
    const l = raw as Partial<OrderLine>;
    if (typeof l?.productId !== "string" || !byId.has(l.productId)) return { ok: false, error: "Unknown item" };
    if (seen.has(l.productId)) return { ok: false, error: "Duplicate item" };
    seen.add(l.productId);
    if (!Number.isInteger(l.quantity) || (l.quantity as number) < 1 || (l.quantity as number) > MAX_QTY_PER_PRODUCT) {
      return { ok: false, error: "Invalid quantity" };
    }
    const product = byId.get(l.productId)!;
    const quantity = l.quantity as number;
    priced.push({ product, quantity, lineCents: product.priceCents * quantity });
  }
  return {
    ok: true,
    lines: priced,
    merchCents: priced.reduce((s, l) => s + l.lineCents, 0),
    items: priced.reduce((s, l) => s + l.quantity, 0),
  };
}

// Direct-to-supporter shipping: same calibrated USPS Ground Advantage table as
// the storefront, from campaign product weights. No free-shipping threshold.
export function directShippingCents(lines: { product: Pick<PublicProduct, "weightG">; quantity: number }[]): number {
  const weight = lines.reduce((s, l) => s + l.product.weightG * l.quantity, 0) + PACKAGING_G;
  return groundAdvantageCents(weight);
}

// Compact "id:qty,id:qty" for Stripe metadata (500-char limit per value).
export function encodeLines(lines: { product: { id: string }; quantity: number }[]): string {
  return lines.map((l) => `${l.product.id}:${l.quantity}`).join(",");
}
export function decodeLines(s: string | undefined): OrderLine[] {
  if (!s) return [];
  return s.split(",").flatMap((part) => {
    const [productId, q] = part.split(":");
    const quantity = Number(q);
    return productId && Number.isInteger(quantity) && quantity > 0 ? [{ productId, quantity }] : [];
  });
}

// One paid fundraiser order as read back from Stripe.
export type PaidOrder = {
  merchCents: number;     // merchandise subtotal at purchase, excl. tax and shipping
  amountCents: number;    // total charged
  refundedCents: number;  // total refunded on the charge
  lines: OrderLine[];
  fulfillment: Fulfillment;
};

export type CampaignTotals = {
  orders: number;
  merchandiseCents: number; // paid merchandise less merchandise refunds
  itemsOrdered: number;     // items in orders that were not fully refunded
  groupOrders: number;
  directOrders: number;
  itemCostCents: number;
  spoolCostCents: number;
  proceedsCents: number;    // merchandise less agreed costs, floored at 0
  organizationCents: number;
};

// Refund treatment (working assumption, confirm with owner): refunds come out
// of merchandise first, capped at the merchandise subtotal, so refunded tax
// and shipping never reduce the total. A fully refunded order also drops its
// items and item costs. The organization's share is rounded down to the cent
// so the public figure is never overstated.
export function computeTotals(
  orders: PaidOrder[],
  unitCostCents: Record<string, number>,
  terms: Pick<ProceedsTerms, "sharePercent" | "spoolCosts">,
): CampaignTotals {
  let merchandiseCents = 0, itemsOrdered = 0, itemCostCents = 0, groupOrders = 0, directOrders = 0, counted = 0;
  for (const o of orders) {
    const fullyRefunded = o.amountCents > 0 && o.refundedCents >= o.amountCents;
    if (fullyRefunded) continue;
    counted++;
    merchandiseCents += o.merchCents - Math.min(o.refundedCents, o.merchCents);
    if (o.fulfillment === "group") groupOrders++; else directOrders++;
    for (const l of o.lines) {
      itemsOrdered += l.quantity;
      itemCostCents += (unitCostCents[l.productId] ?? 0) * l.quantity;
    }
  }
  const spoolCostCents = terms.spoolCosts.reduce((s, sp) => s + sp.cents, 0);
  const proceedsCents = Math.max(0, merchandiseCents - itemCostCents - spoolCostCents);
  const share = terms.sharePercent ?? 0;
  const organizationCents = Math.floor((proceedsCents * share) / 100);
  return { orders: counted, merchandiseCents, itemsOrdered, groupOrders, directOrders, itemCostCents, spoolCostCents, proceedsCents, organizationCents };
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
