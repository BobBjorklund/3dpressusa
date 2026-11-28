import Link from "next/link";

export const metadata = {
  title: "Cookies - 3DPress USA",
};

const link = "text-federal-blue underline underline-offset-2 hover:text-white";

export default function CookiesPage() {
  return (
    <main className="min-h-screen bg-gunmetal text-white">
      <div className="mx-auto max-w-3xl px-6 py-14 md:px-8">

        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-brushed-aluminum">
          Legal
        </div>
        <h1 className="font-display text-4xl uppercase tracking-tight">Cookies</h1>
        <p className="mt-2 text-sm text-brushed-aluminum/60">Last updated: November 27, 2026</p>

        <div className="mt-10 space-y-10 text-brushed-aluminum leading-7">

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">The short version</h2>
            <p>
              We don&apos;t track you. No analytics, no ad pixels, no third-party tracking scripts,
              nothing following you around the internet after you leave. That&apos;s why there&apos;s
              no &ldquo;accept all cookies&rdquo; pop-up here - the law only requires one when a site
              stores things it doesn&apos;t actually need, and we don&apos;t.
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">Everything we store</h2>
            <p>Here&apos;s the complete list. It&apos;s short on purpose.</p>
            <ul className="mt-3 list-disc list-inside space-y-2 text-brushed-aluminum">
              <li>
                <strong className="text-white">Your cart.</strong> Saved in your browser&apos;s local
                storage so it&apos;s still there if you refresh or come back later. It never leaves
                your device until you check out.
              </li>
              <li>
                <strong className="text-white">This notice.</strong> If you click &ldquo;Don&apos;t
                show this again,&rdquo; your browser remembers that - and that&apos;s all it
                remembers.
              </li>
              <li>
                <strong className="text-white">Checkout.</strong> Payment happens on{" "}
                <a href="https://stripe.com/privacy" className={link} target="_blank" rel="noopener noreferrer">Stripe</a>&apos;s
                own secure page, which uses its own cookies to process your payment and catch fraud.
              </li>
            </ul>
            <p className="mt-3">
              (Our own admin login uses a cookie too, but that&apos;s only for us - you&apos;ll
              never get it.)
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">If that ever changes</h2>
            <p>
              If we ever add anything that isn&apos;t strictly needed to run the store, we&apos;ll
              ask first with a real opt-in - off by default - and update this page before it goes
              live.
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">Clearing it</h2>
            <p>
              You can clear all of it any time from your browser&apos;s settings. The only side
              effect: your cart empties and this notice says hi again.
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">Questions</h2>
            <p>
              See our <Link href="/legal/privacy" className={link}>Privacy Policy</Link>, or reach
              us at{" "}
              <a href="mailto:info@3dpressusa.com" className={link}>info@3dpressusa.com</a>.
            </p>
          </section>

        </div>

        <div className="mt-12 border-t border-brushed-aluminum/15 pt-6">
          <Link href="/" className="text-sm text-brushed-aluminum transition hover:text-white">
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
