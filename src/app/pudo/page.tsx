import type { Metadata } from "next";
import Link from "next/link";
import { fetchLockers } from "@/lib/pudo";
import { PudoLockerExplorer } from "@/components/pudo/pudo-locker-explorer";

export const metadata: Metadata = {
  title: "Pudo lockers",
  description: "Find Pudo locker locations for Kama Shoetra drop-off and collection.",
};

export default async function PudoPage() {
  const lockers = await fetchLockers();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Pudo locker integration
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Production uses the Pudo API to list lockers, reserve a slot, and show a QR/PIN on your order after payment.
        Below is a live preview using mock data until <code className="font-mono text-xs">PUDO_API_BASE_URL</code> is
        set.
      </p>

      <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
        <PudoLockerExplorer lockers={lockers} />
      </div>

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">Use in a booking</h2>
        <p className="mt-2">
          When you{" "}
          <Link href="/book" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
            book a service
          </Link>
          , choose <strong>Pudo locker</strong> and pick a location — the same list powers checkout and your order
          confirmation.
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
