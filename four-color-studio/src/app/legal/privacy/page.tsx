import Link from "next/link";

export const metadata = {
  title: "Privacy Policy - 3DPress USA",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-gunmetal text-white">
      <div className="mx-auto max-w-3xl px-6 py-14 md:px-8">

        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-brushed-aluminum">
          Legal
        </div>
        <h1 className="font-display text-4xl uppercase tracking-tight">Privacy Policy</h1>
        <p className="mt-2 text-sm text-brushed-aluminum/60">Last updated: November 27, 2026</p>

        <div className="mt-10 space-y-10 text-brushed-aluminum leading-7">

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">The short version</h2>
            <p>
              We collect only what we need to fulfill your order and send you a receipt. We
              don&apos;t sell your data, we don&apos;t build profiles on you, and we don&apos;t
              send marketing spam. We&apos;re a small American business - not a data broker.
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">What we collect</h2>
            <p>When you place an order we collect:</p>
            <ul className="mt-3 list-disc list-inside space-y-1 text-brushed-aluminum">
              <li>Your name and email address</li>
              <li>Your shipping address</li>
              <li>Your order contents and total</li>
            </ul>
            <p className="mt-3">
              We <strong className="text-white">never see your payment card details.</strong> All
              payment processing is handled directly by{" "}
              <a href="https://stripe.com/privacy" className="text-federal-blue underline underline-offset-2 hover:text-white" target="_blank" rel="noopener noreferrer">Stripe</a>.
              Your card number, CVV, and billing details go straight to Stripe and never touch
              our servers.
            </p>
            <p className="mt-3">
              If you use our <strong className="text-white">pet coasters</strong> design tool, we
              also collect the photo you upload, along with your email and any design notes you
              give us. That photo is stored with{" "}
              <a href="https://vercel.com/legal/privacy-policy" className="text-federal-blue underline underline-offset-2 hover:text-white" target="_blank" rel="noopener noreferrer">Vercel</a>{" "}
              (our hosting provider) so we can review it and send back design options - it&apos;s
              used only to build your coaster set, unless you give us permission to feature it
              (see <a href="#feature-your-pet" className="text-federal-blue underline underline-offset-2 hover:text-white">Featuring your pet</a> below).
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">How we use it</h2>
            <ul className="list-disc list-inside space-y-1 text-brushed-aluminum">
              <li>To fulfill and ship your order</li>
              <li>To send you an order confirmation email via Brevo</li>
              <li>To contact you if there&apos;s a problem with your order</li>
              <li>To design and send back pet coaster proposals, if you use that tool</li>
            </ul>
            <p className="mt-3">
              That&apos;s it. We don&apos;t use your information for advertising (beyond featuring
              a pet coaster you&apos;ve explicitly agreed to let us show), we only add you to a
              marketing list if you ask us to (see below), and we don&apos;t share it with third
              parties beyond what&apos;s necessary to ship your package (i.e., USPS gets your address).
            </p>
          </section>

          <section id="seasonal-emails">
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">Seasonal drop emails</h2>
            <p>
              We only add you to a marketing list at your request. No discount code dangled to
              pressure you into it, no pre-checked box, no &ldquo;we miss you&rdquo; guilt trips.
            </p>
            <p className="mt-3">
              If you want a heads-up when seasonal faceplates drop - we want you to have them in
              time to actually rock them during the season - just ask to be added by emailing{" "}
              <a href="mailto:marketing@3dpressusa.com" className="text-federal-blue underline underline-offset-2 hover:text-white">
                marketing@3dpressusa.com
              </a>. You&apos;ll hear from us a handful of times a year: new holiday collections, and
              &ldquo;order by this date to get it in time&rdquo; reminders. That&apos;s the whole list.
              No texts, ever.
            </p>
            <p className="mt-3">
              Opt out any time, however you like: click the unsubscribe link in any email, reply
              &ldquo;stop,&rdquo; or send a carrier pigeon. (If one actually shows up, we&apos;ll
              honor it. Why not.)
            </p>
            <p className="mt-3">
              Order confirmations and shipping updates aren&apos;t marketing - you&apos;ll get those
              for any order either way.
            </p>
          </section>

          <section id="feature-your-pet">
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">Featuring your pet</h2>
            <p>
              Now and then we may reach out to a pet coaster customer to ask permission to use
              their coaster artwork and the photo it was based on in our marketing. If you say
              yes, your coasters are on us - free, shipping included. These offers are made at
              our discretion, and we never use your photo or artwork this way without your
              explicit permission. You can say no, and you can change your mind later; just
              email us and we&apos;ll stop using them in anything new.
            </p>
            <p className="mt-3">
              Think your animal would make a great model and want some free coasters? Drop us a
              line at{" "}
              <a href="mailto:marketing@3dpressusa.com" className="text-federal-blue underline underline-offset-2 hover:text-white">
                marketing@3dpressusa.com
              </a>.
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">Cookies</h2>
            <p>
              We store only what the site needs to work: your cart (in your browser&apos;s local
              storage) and, on Stripe&apos;s own checkout page, what Stripe needs to process your
              payment. We don&apos;t run ad trackers, analytics pixels, or any third-party
              tracking scripts. The full list is on our{" "}
              <Link href="/legal/cookies" className="text-federal-blue underline underline-offset-2 hover:text-white">Cookies</Link> page.
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">How long we keep your data</h2>
            <p>
              We retain order records for as long as required to handle warranty claims,
              chargebacks, or disputes - typically no longer than 2 years. Stripe retains
              payment records per their own retention policy.
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">Your rights</h2>
            <p>
              You can request a copy of the data we hold on you, ask us to correct it, or ask
              us to delete it. Email{" "}
              <a href="mailto:info@3dpressusa.com" className="text-federal-blue underline underline-offset-2 hover:text-white">
                info@3dpressusa.com
              </a>{" "}
              and we&apos;ll take care of it.
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg uppercase tracking-wide text-white">Contact</h2>
            <p>
              Questions about this policy? Reach us at{" "}
              <a href="mailto:info@3dpressusa.com" className="text-federal-blue underline underline-offset-2 hover:text-white">
                info@3dpressusa.com
              </a>.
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
