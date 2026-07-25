import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Notifications",
  description: "How Kama Shoetra reaches you — WhatsApp, email, and SMS.",
};

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Notifications</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Stay informed across booking, pickup, cleaning progress, and subscription renewals. The app is wired for{" "}
        <strong>email</strong> (Postmark) and <strong>SMS</strong> (Twilio) when environment variables are set;
        <strong> WhatsApp Business</strong> can be connected alongside or instead of SMS for South African customers.
      </p>

      <section className="mt-8 space-y-4 text-sm text-zinc-700 dark:text-zinc-300">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">WhatsApp</h2>
          <p className="mt-2">
            Ideal for locker reminders and &ldquo;ready for pickup&rdquo; messages. Integrate the{" "}
            <strong>WhatsApp Business Platform</strong> (Meta) or your BSP; map the same events you send via SMS.
          </p>
          <p className="mt-2 text-xs text-zinc-500">
            Implementation: add a small sender module next to <code className="font-mono">src/lib/notifications.ts</code>{" "}
            and call it from order status changes.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">Email (Postmark)</h2>
          <p className="mt-2">Booking confirmations, status updates, subscription reminders — set POSTMARK_* env vars.</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">SMS (Twilio)</h2>
          <p className="mt-2">Short alerts for drop-off and pickup — set TWILIO_* env vars.</p>
        </div>
      </section>

      <div className="mt-8 flex flex-col gap-3">
        <Link
          href="/profile"
          className="rounded-full bg-emerald-700 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
        >
          Update phone & email
        </Link>
        <Link
          href="/support"
          className="rounded-full border border-zinc-300 px-5 py-3 text-center text-sm font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Contact support
        </Link>
      </div>

      <p className="mt-10 text-center text-sm text-zinc-500">
        <Link href="/functions" className="hover:text-zinc-800 dark:hover:text-zinc-300">
          ← All features
        </Link>
      </p>
    </div>
  );
}
