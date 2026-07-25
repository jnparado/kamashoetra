import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "Orders, revenue, subscriptions, and support for Kama Shoetra staff.",
};

export default async function AdminHomePage() {
  const [orderCount, paidSum, activeSubs] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      where: { paidAt: { not: null } },
      _sum: { totalCents: true },
    }),
    prisma.subscription.count({ where: { status: "ACTIVE" } }),
  ]);

  const revenue = paidSum._sum.totalCents ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Operational snapshot — refine with date filters and exports when you connect analytics.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Orders</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{orderCount}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Paid revenue (all time)</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{formatZAR(revenue)}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Active subscriptions</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{activeSubs}</p>
        </div>
      </div>
    </div>
  );
}
