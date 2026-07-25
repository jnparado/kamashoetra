import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Payments",
  description: "How Kama Shoetra uses Yoco for secure checkout.",
};

export default function PaymentsPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Yoco payment integration
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Checkout uses <strong>Yoco Hosted Checkout</strong> (or your configured flow). Successful payments mark the
        order as paid, store a Yoco reference, and move fulfilment to <strong>pending pickup</strong> (locker or
        store).
      </p>

      <ul className="mt-8 list-inside list-disc space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
        <li>
          <strong>Checkout:</strong>{" "}
          <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">/checkout/[orderId]</code>
        </li>
        <li>
          <strong>Webhook:</strong>{" "}
          <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">/api/webhooks/yoco</code>{" "}
          (verify signatures in production)
        </li>
        <li>
          <strong>Dev / fallback:</strong>{" "}
          <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">/api/checkout/mock-success</code>
        </li>
      </ul>

      <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        Set <code className="font-mono text-xs">YOCO_SECRET_KEY</code>,{" "}
        <code className="font-mono text-xs">NEXT_PUBLIC_YOCO_PUBLIC_KEY</code>, and optional{" "}
        <code className="font-mono text-xs">YOCO_WEBHOOK_SECRET</code> in your environment — see{" "}
        <code className="font-mono text-xs">env.example</code>.
      </p>

      <div className="mt-8 flex flex-col gap-3">
        <Link
          href="/orders"
          className="rounded-full bg-emerald-700 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
        >
          View orders & payment status
        </Link>
        <Link
          href="/profile"
          className="rounded-full border border-zinc-300 px-5 py-3 text-center text-sm font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Saved Yoco methods (profile)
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
