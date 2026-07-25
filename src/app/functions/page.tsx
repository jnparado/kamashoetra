import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "App features",
  description:
    "Navigate Kama Shoetra by function — auth, booking, Pudo, subscriptions, payments, orders, admin, and notifications.",
};

const items = [
  {
    href: "/auth",
    title: "User authentication",
    body: "Sign up, log in, and manage your account. Email & password; profile stores contact and Yoco preferences.",
    num: "01",
  },
  {
    href: "/booking",
    title: "Service selection & booking",
    body: "Choose sneaker cleaning, signature gear, or laundry — one-time or subscription — then customize and confirm.",
    num: "02",
  },
  {
    href: "/pudo",
    title: "Pudo locker integration",
    body: "Browse nationwide locker locations (API-ready), preview maps, and use lockers during checkout.",
    num: "03",
  },
  {
    href: "/subscription",
    title: "Subscription model",
    body: "Monthly plan, renewals, pause or cancel — aligned with delivery cost coverage.",
    num: "04",
  },
  {
    href: "/orders",
    title: "Order tracking",
    body: "Active and past bookings, status lifecycle, ETA, and locker PIN/QR after payment.",
    num: "05",
  },
  {
    href: "/payments",
    title: "Yoco payment integration",
    body: "Hosted checkout, success handling, webhooks, and how charges appear on your order.",
    num: "06",
  },
  {
    href: "/admin",
    title: "Admin dashboard",
    body: "Orders, revenue snapshot, support tickets — staff only.",
    num: "07",
  },
  {
    href: "/notifications",
    title: "Notifications",
    body: "WhatsApp, email (Postmark), and SMS (Twilio) — what we send and how to reach us.",
    num: "08",
  },
] as const;

export default function FunctionsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="border-b border-zinc-200/60 bg-gradient-to-b from-emerald-50/50 to-transparent dark:border-zinc-800 dark:from-emerald-950/20">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            How the app works
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-zinc-600 dark:text-zinc-400">
            Each core feature has its own entry point. Flows like checkout live under{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">
              /checkout/[order]
            </code>{" "}
            after you create a booking.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <ul className="flex flex-col gap-4">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="card-hover group flex gap-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                  {item.num}
                </span>
                <div className="flex-1">
                  <span className="font-medium text-zinc-900 dark:text-zinc-50">{item.title}</span>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.body}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-emerald-700 transition-colors group-hover:text-emerald-800 dark:text-emerald-400">
                    Open
                    <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-center text-sm text-zinc-500">
          <Link href="/" className="transition-colors hover:text-zinc-800 dark:hover:text-zinc-300">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
