import Link from "next/link";
import {
  SelectServiceHeader,
  ServiceSelectGrid,
} from "@/components/services/service-select-grid";
import { NeonSneaker } from "@/components/ui/neon-sneaker";
import { formatZAR, SUBSCRIPTION_MONTHLY_CENTS } from "@/lib/pricing";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-24">
        <div className="pointer-events-none absolute left-1/2 top-8 -translate-x-1/2 animate-float-sneaker">
          <NeonSneaker className="h-32 w-44 opacity-80" glow="mixed" />
        </div>

        <div className="relative mx-auto max-w-4xl pt-28 text-center">
          <p className="font-display animate-fade-up text-xs tracking-[0.3em] text-white/40">
            KAMA SHOETRA · NATIONWIDE · PUDO · YOCO
          </p>
          <h1 className="font-display animate-fade-up mt-4 text-4xl font-black uppercase tracking-widest sm:text-5xl lg:text-6xl">
            <span className="neon-text-gradient">Shoe Cleaning</span>
          </h1>
          <div className="neon-divider mx-auto mt-4 max-w-xs" />
          <p className="animate-fade-up mx-auto mt-6 max-w-lg text-sm leading-relaxed text-white/60">
            Professional sneaker care, signature gear cleaning, and laundry — delivered via Pudo
            lockers across South Africa.
          </p>
        </div>
      </section>

      {/* Select Service */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <SelectServiceHeader />
          <div className="mt-16">
            <ServiceSelectGrid />
          </div>
        </div>
      </section>

      {/* Billing toggle */}
      <section className="px-4 py-12 sm:px-6">
        <div className="mx-auto flex max-w-lg flex-col gap-4 sm:flex-row sm:gap-5">
          <Link href="/book?billing=ONE_TIME" className="neon-btn neon-btn-cyan flex-1">
            One-Time Clean
          </Link>
          <Link
            href="/book?billing=SUBSCRIPTION_MONTHLY"
            className="neon-btn neon-btn-pink flex-1"
          >
            Subscription · {formatZAR(SUBSCRIPTION_MONTHLY_CENTS)}/mo
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-cyan-500/10 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="font-display neon-text-pink text-center text-lg font-bold uppercase tracking-[0.2em]">
            How It Works
          </h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              { n: "01", title: "Book Online", desc: "Choose service, add-ons, and pickup method." },
              { n: "02", title: "Drop at Pudo", desc: "Leave items at a locker or Rosebank flagship." },
              { n: "03", title: "Fresh Delivery", desc: "We clean and return via locker with PIN/QR." },
            ].map((step) => (
              <li
                key={step.n}
                className="neon-card neon-border-cyan p-5 text-center"
              >
                <span className="font-display neon-text-cyan text-2xl font-black">{step.n}</span>
                <h3 className="font-display mt-3 text-xs font-bold uppercase tracking-wider text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs text-white/50">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Perks row */}
      <section className="px-4 py-12 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-4">
          {["Pudo Lockers", "Yoco Payments", "Subscriptions", "Order Tracking"].map((perk) => (
            <span
              key={perk}
              className="font-display rounded-full border border-cyan-500/30 px-4 py-2 text-xs uppercase tracking-wider text-cyan-400"
              style={{ boxShadow: "0 0 8px rgba(0,255,255,0.2)" }}
            >
              {perk}
            </span>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden px-4 py-16 sm:px-6">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-fuchsia-900/20 via-transparent to-cyan-900/20" />
        <div className="relative mx-auto max-w-lg text-center">
          <h2 className="font-display neon-text-pink text-2xl font-black uppercase tracking-widest">
            Ready to Refresh?
          </h2>
          <p className="mt-4 text-sm text-white/50">
            Create an account and book your first clean today.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/signup" className="neon-btn neon-btn-pink">
              Create Account
            </Link>
            <Link href="/services" className="neon-btn neon-btn-cyan">
              All Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
