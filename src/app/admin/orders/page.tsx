import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/pricing";

const statusLabels: Record<string, string> = {
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PENDING_PICKUP: "Pending pickup",
  IN_CLEANING: "In cleaning",
  READY_FOR_COLLECTION: "Ready for collection",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { email: true, name: true } } },
  });

  return (
    <div>
      <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">All orders</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Open a row to change status, assign staff, and trigger customer notifications.
      </p>
      <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-500 dark:bg-zinc-900/80">
            <tr>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">Customer</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-zinc-100 dark:border-zinc-800">
                <td className="px-3 py-2 font-mono text-xs">
                  <Link href={`/admin/orders/${o.id}`} className="text-emerald-700 hover:underline dark:text-emerald-400">
                    {o.id.slice(0, 10)}…
                  </Link>
                </td>
                <td className="px-3 py-2">
                  <span className="text-zinc-900 dark:text-zinc-100">{o.user.email}</span>
                  {o.user.name && (
                    <span className="ml-1 text-zinc-500 dark:text-zinc-400">({o.user.name})</span>
                  )}
                </td>
                <td className="px-3 py-2">{statusLabels[o.status] ?? o.status}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatZAR(o.totalCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
