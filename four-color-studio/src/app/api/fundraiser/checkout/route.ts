import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getPublicCampaign } from "@/lib/fundraiser/campaigns";
import { directShippingCents, encodeLines, formatBenefit, priceOrder, type Fulfillment } from "@/lib/fundraiser/core";
import { META } from "@/lib/fundraiser/stripe-totals";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Checkout entry point for fundraiser campaign pages (FundraiserOrderForm).
// Separate from /api/checkout because campaign items are not storefront
// item types and use campaign prices and shipping rules. Everything is
// re-validated here: slug, campaign availability, product ids, quantities,
// prices (taken from the server-side campaign record) and shipping choice.
//
// Fulfillment:
//   group  - no shipping charge, no shipping address; the order goes into the
//            group shipment to the team representative, who coordinates pickup.
//   direct - collects the supporter's address and charges the quoted USPS
//            Ground Advantage rate, which the page showed before payment.
//
// The campaign slug, fulfillment choice, merchandise subtotal and lines are
// written to both the Checkout Session and its PaymentIntent metadata. The
// webhook reads the session copy for emails and the order list; the public
// totals search the PaymentIntent copy (see lib/fundraiser/stripe-totals.ts).

export async function POST(req: NextRequest) {
  let body: { slug?: unknown; lines?: unknown; fulfillment?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (typeof body.slug !== "string") {
    return NextResponse.json({ error: "Unknown fundraiser" }, { status: 400 });
  }
  const found = getPublicCampaign(body.slug);
  if (!found) {
    return NextResponse.json({ error: "This fundraiser isn't available" }, { status: 404 });
  }
  const { pub } = found;
  if (pub.phase !== "open") {
    return NextResponse.json({ error: "This fundraiser is no longer taking orders" }, { status: 409 });
  }

  if (body.fulfillment !== "group" && body.fulfillment !== "direct") {
    return NextResponse.json({ error: "Choose group pickup or ship to me" }, { status: 400 });
  }
  const fulfillment: Fulfillment = body.fulfillment;

  const priced = priceOrder(pub.products, body.lines);
  if (!priced.ok) {
    return NextResponse.json({ error: priced.error }, { status: 400 });
  }

  // The line description repeats what's included and, when set, the per-item
  // benefit statement, so the checkout page shows the same figure as the listing.
  const line_items = priced.lines.map((l) => {
    const description = [l.product.includes, l.product.benefit && formatBenefit(l.product.benefit, pub.organization)]
      .filter(Boolean)
      .join(" ")
      .slice(0, 250);
    return {
      price_data: {
        currency: "usd",
        product_data: {
          name: `${l.product.name} · ${pub.organization}`.slice(0, 250),
          ...(description ? { description } : {}),
        },
        unit_amount: l.product.priceCents,
      },
      quantity: l.quantity,
    };
  });

  const metadata: Record<string, string> = {
    [META.campaign]: pub.slug,
    [META.fulfillment]: fulfillment,
    [META.merchCents]: String(priced.merchCents),
    [META.lines]: encodeLines(priced.lines),
  };

  const DAY = "business_day" as const;
  const base = process.env.NEXT_PUBLIC_BASE_URL;

  const fulfillmentParams: Partial<Stripe.Checkout.SessionCreateParams> =
    fulfillment === "direct"
      ? {
          shipping_address_collection: { allowed_countries: ["US"] },
          shipping_options: [
            {
              shipping_rate_data: {
                type: "fixed_amount",
                fixed_amount: { amount: directShippingCents(priced.lines), currency: "usd" },
                display_name: "Ship to me (USPS Ground Advantage)",
                delivery_estimate: {
                  minimum: { unit: DAY, value: 5 },
                  maximum: { unit: DAY, value: 7 },
                },
              },
            },
          ],
        }
      : {
          // Tax still needs a location when nothing is shipped to the buyer.
          billing_address_collection: "required",
          custom_text: {
            submit: {
              message: `Group pickup · Free. Your order ships with the ${pub.organization} group order to the team representative, who will coordinate pickup.`.slice(0, 1200),
            },
          },
        };

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      automatic_tax: { enabled: true },
      ...fulfillmentParams,
      metadata,
      payment_intent_data: { metadata },
      success_url: `${base}/success?session_id={CHECKOUT_SESSION_ID}&fundraiser=${encodeURIComponent(pub.slug)}`,
      cancel_url: `${base}/fundraiser/${encodeURIComponent(pub.slug)}`,
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[fundraiser checkout] session create failed:", err);
    return NextResponse.json({ error: "Checkout is unavailable right now. Please try again." }, { status: 502 });
  }
}
