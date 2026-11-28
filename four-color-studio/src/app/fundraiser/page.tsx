import type { Metadata } from "next";
import ContentCard from "@/components/ContentCard";
import EyebrowBadge from "@/components/EyebrowBadge";
import SpecPlate from "@/components/SpecPlate";

// Public explainer for the team fundraiser program. Copy comes from the
// fundraising sprint plan (sprintAddFundRaising.md). Campaigns themselves are
// created by the owner only (lib/fundraiser/campaigns.ts); this page just
// starts the conversation by email.

export const metadata: Metadata = {
  title: "Team Fundraisers | 3DPress USA",
  description:
    "Raise money in your team colors. Team logo pendants, coasters, hitch covers, and mini helmets, made to order in East Windsor, NJ.",
};

const MAILTO = "mailto:designs@3dpressusa.com?subject=Local%20team%20fundraiser";

const STEPS = [
  {
    title: "Tell us about your team.",
    body: "Email us your team or school group name and what you’re raising money for. Send your logo if you have it. If you need help finding the right artwork, we can help.",
  },
  {
    title: "Pick your gear.",
    body: "We’ll agree on the products, colors, prices, and your organization’s share before your fundraiser goes live. An authorized representative signs off on use of your logo.",
  },
  {
    title: "Share your link.",
    body: "Your supporters order and pay right on our site. We handle the payments, printing, and shipping. Your team can follow the totals on its fundraiser page.",
  },
];

function EmailButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={MAILTO}
      className={`inline-flex items-center justify-center rounded-sm bg-plate-red px-6 py-3.5 font-display text-sm uppercase tracking-wide text-white transition hover:bg-plate-red/85 active:scale-[0.98] ${className}`}
    >
      Email us to get started
    </a>
  );
}

export default function FundraiserLandingPage() {
  return (
    <main className="relative min-h-screen text-white">
      <div className="fixed inset-0 -z-10 bg-gunmetal" />

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-12 md:px-8 md:pt-16">
        <div className="flex max-w-3xl flex-col gap-5">
          <EyebrowBadge>Team Fundraisers</EyebrowBadge>
          <h1 className="font-display text-4xl uppercase tracking-tight md:text-6xl">
            Raise money in your team colors
          </h1>
          <p className="text-lg leading-8 text-brushed-aluminum">
            We print pendants, coasters, hitch covers, and mini helmets with your team logo in up to three team colors.
            Everything is made to order in East Windsor, NJ, for local sports teams and school groups.
          </p>
          <p className="w-fit rounded-sm border border-hazard-yellow/40 bg-hazard-yellow/10 px-4 py-2 font-display text-base uppercase tracking-wide text-hazard-yellow">
            Black is always included as a free fourth color
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <EmailButton />
            <span className="font-mono text-xs text-brushed-aluminum">designs@3dpressusa.com</span>
          </div>
        </div>
      </section>

      {/* Three steps */}
      <section className="mx-auto max-w-7xl px-6 pb-10 md:px-8">
        <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-brushed-aluminum">How it works</div>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <SpecPlate accent={i === 0 ? "red" : i === 1 ? "yellow" : "blue"} className="h-full px-6 py-7">
                <div className="font-display text-4xl text-white/30">{String(i + 1).padStart(2, "0")}</div>
                <h2 className="mt-2 font-display text-xl uppercase tracking-wide text-white">{s.title}</h2>
                <p className="mt-2 text-sm leading-6 text-brushed-aluminum">{s.body}</p>
              </SpecPlate>
            </li>
          ))}
        </ol>
      </section>

      {/* Proceeds and shipping */}
      <section className="mx-auto max-w-7xl px-6 pb-16 md:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <ContentCard>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-brushed-aluminum">Proceeds</div>
            <h2 className="font-display text-xl uppercase tracking-wide text-white">What goes back to your organization</h2>
            <p className="mt-2 text-sm leading-6 text-brushed-aluminum">
              Your organization gets more than half of what’s left after the agreed operating costs. If we need to buy a
              spool for one of your team colors, we include the cost of the spool at what we paid for it.
            </p>
          </ContentCard>
          <ContentCard>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-brushed-aluminum">Shipping</div>
            <h2 className="font-display text-xl uppercase tracking-wide text-white">Choose how to get your order</h2>
            <p className="mt-2 text-sm leading-6 text-brushed-aluminum">
              We cover shipping for the group order to one team representative. Supporters can join that shipment for
              free and pick up from the team, or pay at checkout to have their order shipped directly to them.
            </p>
          </ContentCard>
        </div>

        <SpecPlate accent="red" className="mt-6 flex flex-col items-start gap-4 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl uppercase tracking-tight text-white">Ready to start a fundraiser?</h2>
            <p className="mt-1 text-sm text-brushed-aluminum">Send us your team name, your goal, and your logo if you have it.</p>
          </div>
          <EmailButton className="w-full md:w-auto" />
        </SpecPlate>
      </section>
    </main>
  );
}
