import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Booking",
  description: "Select a service and complete your Kama Shoetra booking.",
};

export default function BookingHubPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Service selection & booking
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Pick sneaker cleaning, signature gear cleaning, or gear laundry. Choose one-time service or a monthly
        subscription, add shoe type and add-ons, then select <strong>Pudo locker</strong> or{" "}
        <strong>store drop-off</strong>. Pricing updates as you go.
      </p>

      <div className="mt-8 flex flex-col gap-3">
        <Link
          href="/services"
          className="rounded-full border border-zinc-300 bg-white px-5 py-3 text-center text-sm font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Browse services
        </Link>
        <Link
          href="/book"
          className="rounded-full bg-emerald-700 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
        >
          Start booking wizard
        </Link>
      </div>

      <section className="mt-10 rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-4 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-300">
        <p className="font-medium text-zinc-900 dark:text-zinc-100">After you confirm</p>
        <p className="mt-1">
          You will be taken to <strong>checkout</strong> for Yoco payment, then to <strong>orders</strong> for
          tracking and locker details.
        </p>
      </section>

      <p className="mt-10 text-center text-sm text-zinc-500">
        <Link href="/functions" className="hover:text-zinc-800 dark:hover:text-zinc-300">
          ← All features
        </Link>
      </p>
    </div>
  );
}
