import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  computeTotals,
  decodeLines,
  directShippingCents,
  encodeLines,
  formatBenefit,
  launchProblems,
  priceOrder,
  publicPhase,
  referenceUnitBenefitCents,
  toPublicCampaign,
  type Campaign,
} from "@/lib/fundraiser/core";

// Run with: npm test

function campaign(over: Partial<Campaign> = {}): Campaign {
  return {
    slug: "hawks-u12",
    organization: "Hawks U12",
    raisingFor: "tournament fees",
    logo: "/x.png",
    colors: ["Navy", "Gold"],
    status: "open",
    showItemsOrdered: true,
    products: [
      { id: "pendant", name: "Team logo pendant", priceCents: 1200, unitCostCents: 300, weightG: 15, confirmed: true },
      { id: "coaster", name: "Team logo coaster", priceCents: 2000, unitCostCents: 500, weightG: 116, confirmed: true },
      { id: "helmet", name: "Team logo mini helmet", priceCents: null, unitCostCents: null, weightG: 60, confirmed: false },
    ],
    groupShipping: { name: "Rep", email: "r@example.com", line1: "1 Main", city: "Town", state: "NJ", postalCode: "08520" },
    terms: { sharePercent: 60, spoolCosts: [] },
    ...over,
  };
}

const NOW = new Date("2027-01-15T12:00:00Z");

describe("launchProblems / publicPhase", () => {
  test("complete open campaign is public; unconfirmed product does not block", () => {
    assert.deepEqual(launchProblems(campaign()), []);
    assert.equal(publicPhase(campaign(), NOW, true), "open");
  });

  test("draft, missing price, missing share, share of 50% all 404", () => {
    assert.equal(publicPhase(campaign({ status: "draft" }), NOW, true), null);
    const noPrice = campaign();
    noPrice.products[0].priceCents = null;
    assert.equal(publicPhase(noPrice, NOW, true), null);
    assert.equal(publicPhase(campaign({ terms: { sharePercent: null, spoolCosts: [] } }), NOW, true), null);
    assert.equal(publicPhase(campaign({ terms: { sharePercent: 50, spoolCosts: [] } }), NOW, true), null);
  });

  test("dates: before opensAt 404s, after closesAt is closed", () => {
    assert.equal(publicPhase(campaign({ opensAt: "2027-02-01T00:00:00Z" }), NOW, true), null);
    assert.equal(publicPhase(campaign({ closesAt: "2027-01-01T00:00:00Z" }), NOW, true), "closed");
    assert.equal(publicPhase(campaign({ status: "finalized" }), NOW, true), "finalized");
  });

  test("dev-only sample never public in production", () => {
    assert.equal(publicPhase(campaign({ devOnly: true }), NOW, true), null);
    assert.equal(publicPhase(campaign({ devOnly: true }), NOW, false), "open");
  });

  test("public view strips private fields and unconfirmed products", () => {
    const pub = toPublicCampaign(campaign(), "open") as unknown as Record<string, unknown>;
    assert.equal("groupShipping" in pub, false);
    assert.equal("terms" in pub, false);
    const products = pub.products as Record<string, unknown>[];
    assert.deepEqual(products.map((p) => p.id), ["pendant", "coaster"]);
    assert.equal(products.some((p) => "unitCostCents" in p), false);
  });
});

describe("per-item benefit", () => {
  test("charitable sales promotion needs a benefit on every confirmed product and a filed agreement", () => {
    const c = campaign({ charitableSalesPromotion: true });
    const problems = launchProblems(c);
    assert.ok(problems.some((p) => p.includes("Team logo pendant") && p.includes("benefit")));
    assert.ok(problems.some((p) => p.includes("written agreement")));
    assert.equal(problems.some((p) => p.includes("mini helmet")), false); // unconfirmed products don't need one
    assert.equal(publicPhase(c, NOW, true), null);

    c.agreementFiledOn = "2026-11-20";
    c.products[0].benefit = { kind: "amount", cents: 540, estimate: true };
    c.products[1].benefit = { kind: "percent", percent: 45, estimate: false };
    assert.deepEqual(launchProblems(c), []);
    assert.equal(publicPhase(c, NOW, true), "open");
  });

  test("benefit values are validated even when not required", () => {
    const c = campaign();
    c.products[0].benefit = { kind: "amount", cents: 5000, estimate: false }; // more than the $12 price
    c.products[1].benefit = { kind: "percent", percent: 0, estimate: true };
    const problems = launchProblems(c);
    assert.ok(problems.some((p) => p.includes("more than the price")));
    assert.ok(problems.some((p) => p.includes("percent")));
  });

  test("benefit reaches the public product and formats as a sentence", () => {
    const c = campaign();
    c.products[0].benefit = { kind: "amount", cents: 540, estimate: true };
    const pub = toPublicCampaign(c, "open");
    assert.deepEqual(pub.products[0].benefit, { kind: "amount", cents: 540, estimate: true });
    assert.equal(pub.products[1].benefit, undefined);
    assert.equal(formatBenefit({ kind: "amount", cents: 540, estimate: true }, "Hawks U12"), "An estimated $5.40 of each purchase benefits Hawks U12.");
    assert.equal(formatBenefit({ kind: "amount", cents: 900, estimate: false }, "Hawks U12"), "$9.00 of each purchase benefits Hawks U12.");
    assert.equal(formatBenefit({ kind: "percent", percent: 44, estimate: true }, "Hawks U12"), "An estimated 44% of each purchase price benefits Hawks U12.");
    assert.equal(formatBenefit({ kind: "percent", percent: 44, estimate: false }, "Hawks U12"), "44% of each purchase price benefits Hawks U12.");
  });

  test("admin reference figure is share of margin, rounded down", () => {
    assert.equal(referenceUnitBenefitCents({ priceCents: 1200, unitCostCents: 300 }, 60), 540);
    assert.equal(referenceUnitBenefitCents({ priceCents: 999, unitCostCents: 0 }, 55), 549); // 549.45
    assert.equal(referenceUnitBenefitCents({ priceCents: null, unitCostCents: 300 }, 60), null);
  });
});

describe("priceOrder", () => {
  const products = toPublicCampaign(campaign(), "open").products;

  test("prices from the record, ignoring any client price", () => {
    const r = priceOrder(products, [{ productId: "pendant", quantity: 2, priceCents: 1 }, { productId: "coaster", quantity: 1 }]);
    assert.ok(r.ok);
    assert.equal(r.merchCents, 4400);
    assert.equal(r.items, 3);
  });

  test("rejects unknown, unconfirmed, duplicate, zero, fractional and huge quantities", () => {
    assert.equal(priceOrder(products, []).ok, false);
    assert.equal(priceOrder(products, [{ productId: "nope", quantity: 1 }]).ok, false);
    assert.equal(priceOrder(products, [{ productId: "helmet", quantity: 1 }]).ok, false);
    assert.equal(priceOrder(products, [{ productId: "pendant", quantity: 1 }, { productId: "pendant", quantity: 1 }]).ok, false);
    assert.equal(priceOrder(products, [{ productId: "pendant", quantity: 0 }]).ok, false);
    assert.equal(priceOrder(products, [{ productId: "pendant", quantity: 1.5 }]).ok, false);
    assert.equal(priceOrder(products, [{ productId: "pendant", quantity: 51 }]).ok, false);
    assert.equal(priceOrder(products, "x").ok, false);
  });

  test("direct shipping uses the storefront USPS table", () => {
    // 1 pendant (15g) + 40g packaging = 55g ≈ 1.9oz → $4.50
    assert.equal(directShippingCents([{ product: { weightG: 15 }, quantity: 1 }]), 450);
  });

  test("lines round-trip through metadata encoding", () => {
    const r = priceOrder(products, [{ productId: "pendant", quantity: 2 }, { productId: "coaster", quantity: 3 }]);
    assert.ok(r.ok);
    assert.deepEqual(decodeLines(encodeLines(r.lines)), [
      { productId: "pendant", quantity: 2 },
      { productId: "coaster", quantity: 3 },
    ]);
  });
});

describe("computeTotals", () => {
  const costs = { pendant: 300, coaster: 500 };
  const terms = { sharePercent: 60, spoolCosts: [{ label: "Gold", cents: 2199 }] };

  test("verified empty campaign is zero", () => {
    const t = computeTotals([], costs, terms);
    assert.equal(t.merchandiseCents, 0);
    assert.equal(t.organizationCents, 0);
    assert.equal(t.proceedsCents, 0); // spool cost never makes it negative
  });

  test("excludes tax and shipping; splits group and direct", () => {
    const t = computeTotals(
      [
        { merchCents: 4400, amountCents: 4691, refundedCents: 0, fulfillment: "group", lines: [{ productId: "pendant", quantity: 2 }, { productId: "coaster", quantity: 1 }] },
        { merchCents: 2000, amountCents: 2582, refundedCents: 0, fulfillment: "direct", lines: [{ productId: "coaster", quantity: 1 }] },
      ],
      costs,
      terms,
    );
    assert.equal(t.merchandiseCents, 6400);
    assert.equal(t.itemsOrdered, 4);
    assert.equal(t.groupOrders, 1);
    assert.equal(t.directOrders, 1);
    assert.equal(t.itemCostCents, 1600);
    assert.equal(t.proceedsCents, 6400 - 1600 - 2199);
    assert.equal(t.organizationCents, Math.floor((2601 * 60) / 100)); // 1560.6 → 1560
  });

  test("full refund drops the order; partial refund comes out of merchandise, capped", () => {
    const full = { merchCents: 2000, amountCents: 2582, refundedCents: 2582, fulfillment: "direct" as const, lines: [{ productId: "coaster", quantity: 1 }] };
    const partial = { merchCents: 1200, amountCents: 1276, refundedCents: 500, fulfillment: "group" as const, lines: [{ productId: "pendant", quantity: 1 }] };
    const overMerch = { merchCents: 1200, amountCents: 1800, refundedCents: 1500, fulfillment: "direct" as const, lines: [{ productId: "pendant", quantity: 1 }] };
    const t = computeTotals([full, partial, overMerch], costs, { sharePercent: 60, spoolCosts: [] });
    assert.equal(t.orders, 2);
    assert.equal(t.merchandiseCents, 700 + 0);
    assert.equal(t.itemsOrdered, 2);
  });
});
