"use client";

import { useState } from "react";
import QuantityStepper from "@/components/QuantityStepper";
import {
  directShippingCents,
  formatBenefit,
  formatCents,
  MAX_QTY_PER_PRODUCT,
  type Fulfillment,
  type PublicCampaign,
} from "@/lib/fundraiser/core";

// Order form on an open campaign page. Kept separate from the storefront
// cart on purpose: campaign items have campaign prices and their own
// shipping choice, and go to /api/fundraiser/checkout, which re-prices
// everything server-side. The shipping figure shown here comes from the same
// directShippingCents() the server charges, so they cannot drift.
export default function FundraiserOrderForm({ campaign }: { campaign: PublicCampaign }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [fulfillment, setFulfillment] = useState<Fulfillment>("group");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lines = campaign.products
    .filter((p) => (qty[p.id] ?? 0) > 0)
    .map((p) => ({ product: p, quantity: qty[p.id] }));
  const merchCents = lines.reduce((s, l) => s + l.product.priceCents * l.quantity, 0);
  const shipCents = fulfillment === "direct" && lines.length > 0 ? directShippingCents(lines) : 0;

  function change(id: string, delta: 1 | -1) {
    setQty((q) => ({ ...q, [id]: Math.min(MAX_QTY_PER_PRODUCT, Math.max(0, (q[id] ?? 0) + delta)) }));
  }

  async function checkout() {
    if (lines.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/fundraiser/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: campaign.slug,
          fulfillment,
          lines: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
      {/* Products */}
      <div>
        <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-brushed-aluminum">Fundraiser gear</div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {campaign.products.map((p) => (
            <li key={p.id} className="flex flex-col overflow-hidden rounded-md border border-brushed-aluminum/25 bg-steel-panel">
              <div className="flex aspect-[4/3] items-center justify-center bg-black/20">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-brushed-aluminum/60">Photo coming soon</span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="font-display text-lg uppercase tracking-wide text-white">{p.name}</div>
                {p.includes && <div className="text-sm text-brushed-aluminum">{p.includes}</div>}
                {p.description && <p className="text-sm leading-6 text-brushed-aluminum">{p.description}</p>}
                {p.benefit && (
                  <p className="rounded-sm border border-hazard-yellow/30 bg-hazard-yellow/10 px-2 py-1 text-xs leading-5 text-hazard-yellow">
                    {formatBenefit(p.benefit, campaign.organization)}
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between pt-2">
                  <span className="font-mono text-base text-white">{formatCents(p.priceCents)}</span>
                  <QuantityStepper value={qty[p.id] ?? 0} onDelta={(d) => change(p.id, d)} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Summary */}
      <div className="flex flex-col gap-4 rounded-md border border-brushed-aluminum/25 bg-steel-panel p-5 lg:sticky lg:top-24">
        <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-brushed-aluminum">How do you want your order?</div>

        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Delivery</legend>
          <Option
            checked={fulfillment === "group"}
            onSelect={() => setFulfillment("group")}
            title="Group pickup · Free"
            body={`Your order ships with the team's group order to the ${campaign.organization} team representative, who coordinates pickup.`}
          />
          <Option
            checked={fulfillment === "direct"}
            onSelect={() => setFulfillment("direct")}
            title={`Ship to me · ${lines.length > 0 ? formatCents(directShippingCents(lines)) : "priced by weight"}`}
            body="We ship your order straight to you by USPS Ground Advantage. You'll enter your address at checkout."
          />
        </fieldset>

        <div className="border-t border-brushed-aluminum/15 pt-3 text-sm">
          {lines.length === 0 ? (
            <p className="text-brushed-aluminum">Add items to see your total.</p>
          ) : (
            <table className="w-full">
              <tbody>
                {lines.map((l) => (
                  <tr key={l.product.id}>
                    <td className="py-1 text-white/85">{l.quantity}× {l.product.name}</td>
                    <td className="py-1 text-right font-mono text-white/85">{formatCents(l.product.priceCents * l.quantity)}</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-1 text-brushed-aluminum">{fulfillment === "group" ? "Group pickup" : "Ship to me"}</td>
                  <td className={`py-1 text-right font-mono ${shipCents === 0 ? "text-emerald-400" : "text-white/85"}`}>
                    {shipCents === 0 ? "FREE" : formatCents(shipCents)}
                  </td>
                </tr>
                <tr className="border-t border-brushed-aluminum/15">
                  <td className="pt-2 font-semibold text-white">Total before tax</td>
                  <td className="pt-2 text-right font-mono font-semibold text-white">{formatCents(merchCents + shipCents)}</td>
                </tr>
              </tbody>
            </table>
          )}
          <p className="mt-2 font-mono text-[10px] text-brushed-aluminum/70">Sales tax is calculated at checkout.</p>
        </div>

        <button
          type="button"
          onClick={checkout}
          disabled={loading || lines.length === 0}
          className="flex w-full items-center justify-center rounded-sm bg-plate-red px-6 py-3.5 font-display text-sm uppercase tracking-wide text-white transition hover:bg-plate-red/85 active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? "Redirecting to Stripe…" : "Checkout"}
        </button>
        {error && <p className="text-center text-xs text-plate-red">{error}</p>}
      </div>
    </div>
  );
}

function Option({ checked, onSelect, title, body }: { checked: boolean; onSelect: () => void; title: string; body: string }) {
  return (
    <label
      className={`flex cursor-pointer gap-3 rounded-sm border p-3 transition ${
        checked ? "border-hazard-yellow/50 bg-hazard-yellow/10" : "border-brushed-aluminum/25 hover:border-brushed-aluminum/45"
      }`}
    >
      <input type="radio" name="fulfillment" checked={checked} onChange={onSelect} className="mt-1 accent-hazard-yellow" />
      <span>
        <span className="block font-display text-sm uppercase tracking-wide text-white">{title}</span>
        <span className="mt-0.5 block text-xs leading-5 text-brushed-aluminum">{body}</span>
      </span>
    </label>
  );
}
