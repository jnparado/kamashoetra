import type { Metadata } from "next";
import Link from "next/link";
import {
  SelectServiceHeader,
  ServiceSelectGrid,
} from "@/components/services/service-select-grid";
import { formatZAR, SUBSCRIPTION_MONTHLY_CENTS } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Services",
  description: "Sneaker cleaning, signature gear care, and gear laundry — one-time or subscription.",
};

export default function ServicesPage() {
  return (
    <div className="flex flex-1 flex-col px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto w-full max-w-6xl">
        <SelectServiceHeader />

        <div className="mt-16">
          <ServiceSelectGrid showPrice />
        </div>

        <div className="mx-auto mt-20 flex max-w-md flex-col gap-4 sm:flex-row sm:gap-5">
          <Link
            href="/book?billing=SUBSCRIPTION_MONTHLY"
            className="neon-btn neon-btn-pink flex-1 py-3.5 text-xs"
          >
            Subscribe · {formatZAR(SUBSCRIPTION_MONTHLY_CENTS)}/mo
          </Link>
        </div>

        <p className="mt-16 text-center">
          <Link href="/" className="text-xs text-white/30 transition-colors hover:text-cyan-400">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
