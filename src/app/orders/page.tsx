import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Order tracking",
  description: "Your Kama Shoetra bookings, status lifecycle, and pickup details.",
};

const statusLabels: Record<string, string> = {
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PENDING_PICKUP: "Pending pickup",
  IN_CLEANING: "In cleaning",
  READY_FOR_COLLECTION: "Ready for collection",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/orders");
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Your orders</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Track cleaning progress and pickup. Status updates can trigger email/SMS when Postmark/Twilio are
        configured.
      </p>

      {orders.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
          No bookings yet.{" "}
          <Link href="/services" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
            Browse services
          </Link>
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orders/${o.id}`}
                className="flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white px-4 py-3 transition hover:border-emerald-600/40 dark:border-zinc-800 dark:bg-zinc-900/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-mono text-xs text-zinc-500">{o.id.slice(0, 12)}…</p>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {statusLabels[o.status] ?? o.status}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {new Date(o.createdAt).toLocaleString("en-ZA", { dateStyle: "medium" })}
                  </p>
                </div>
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                  {formatZAR(o.totalCents)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
