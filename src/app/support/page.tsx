import type { Metadata } from "next";
import Link from "next/link";
import { SupportForm } from "@/components/support/support-form";

export const metadata: Metadata = {
  title: "Support",
  description: "Contact Kama Shoetra customer support.",
};

export default function SupportPage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="border-b border-zinc-200/60 bg-gradient-to-b from-emerald-50/50 to-transparent dark:border-zinc-800 dark:from-emerald-950/20">
        <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6 sm:py-20">
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Customer support
          </h1>
          <p className="mt-4 text-zinc-600 dark:text-zinc-400">
            We will follow up by email. For urgent locker issues, mention your order ID and locker
            name.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
          <SupportForm />
        </div>
        <p className="mt-8 text-center text-sm text-zinc-500">
          <Link href="/" className="transition-colors hover:text-zinc-800 dark:hover:text-zinc-300">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
