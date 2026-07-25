import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/booking-wizard";

export const metadata: Metadata = {
  title: "Book a service",
  description: "Choose sneaker cleaning, gear care, or laundry — Pudo or store drop-off.",
};

function BookFallback() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-sm text-zinc-500">Loading booking…</div>
  );
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; billing?: string }>;
}) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<BookFallback />}>
      <BookingWizard initialService={sp.service} initialBilling={sp.billing} />
    </Suspense>
  );
}
