import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/pricing";
import { ORDER_STATUSES } from "@/lib/domain";
import { AdminOrderForm } from "@/components/admin/admin-order-form";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: { select: { email: true, name: true, phone: true } } },
  });
  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-xl">
      <h2 className="font-mono text-sm text-zinc-500">{order.id}</h2>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        {order.user.email}
        {order.user.name && ` · ${order.user.name}`}
      </p>
      <dl className="mt-6 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">Total</dt>
          <dd className="font-semibold">{formatZAR(order.totalCents)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">Service</dt>
          <dd>{order.serviceKind.replace(/_/g, " ")}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">Delivery</dt>
          <dd className="text-right">{order.deliveryMethod.replace(/_/g, " ")}</dd>
        </div>
      </dl>

      <div className="mt-8">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Update order</h3>
        <AdminOrderForm orderId={order.id} status={order.status} assignedStaffName={order.assignedStaffName} />
      </div>
    </div>
  );
}
