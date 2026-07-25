import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/pricing";
import { OrderTimeline, statusLabels } from "@/components/orders/order-timeline";
import { LockerQrCode } from "@/components/orders/locker-qr-code";
import { CancelOrderButton } from "@/components/orders/cancel-order-button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orderId: string }>;
}): Promise<Metadata> {
  const { orderId } = await params;
  return { title: `Order ${orderId.slice(0, 8)}…` };
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const { orderId } = await params;
  const sp = await searchParams;
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/orders/${orderId}`);
  }

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
    include: {
      statusEvents: { orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!order) {
    redirect("/orders");
  }

  let addOns: string[] = [];
  try {
    addOns = JSON.parse(order.addOnsJson) as string[];
    if (!Array.isArray(addOns)) addOns = [];
  } catch {
    addOns = [];
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      {sp.paid && (
        <p className="neon-border-cyan mb-6 rounded-xl px-4 py-3 text-xs text-cyan-300">
          Payment recorded. Drop off at your locker or store when ready.
        </p>
      )}

      <h1 className="font-display neon-text-cyan text-lg font-black uppercase tracking-widest">
        Order Details
      </h1>
      <p className="mt-1 font-mono text-xs text-white/40">{order.id}</p>

      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-white/40">Status</dt>
          <dd className="font-medium text-white">{statusLabels[order.status] ?? order.status}</dd>
        </div>
        {order.estimatedCompletionAt && (
          <div className="flex justify-between gap-4">
            <dt className="text-white/40">Est. completion</dt>
            <dd className="text-cyan-400">
              {new Date(order.estimatedCompletionAt).toLocaleString("en-ZA", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-white/40">Total</dt>
          <dd className="neon-text-pink font-bold">{formatZAR(order.totalCents)}</dd>
        </div>
        {order.subscriptionDiscountCents > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-white/40">Subscriber discount</dt>
            <dd className="text-green-400">−{formatZAR(order.subscriptionDiscountCents)}</dd>
          </div>
        )}
        {order.yocoTransactionId && (
          <div className="flex justify-between gap-4">
            <dt className="text-white/40">Yoco reference</dt>
            <dd className="max-w-[60%] break-all font-mono text-xs text-white/60">
              {order.yocoTransactionId}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-white/40">Delivery</dt>
          <dd className="text-right text-white/70">
            {order.deliveryMethod === "PUDO_LOCKER" ? (
              <>
                Pudo locker
                {order.pudoLockerName && (
                  <>
                    <br />
                    {order.pudoLockerName}
                  </>
                )}
                {order.pudoLockerAddress && (
                  <>
                    <br />
                    <span className="text-white/50">{order.pudoLockerAddress}</span>
                  </>
                )}
              </>
            ) : (
              order.storeDropOffLocation ?? "Store drop-off"
            )}
          </dd>
        </div>
      </dl>

      <OrderTimeline currentStatus={order.status} events={order.statusEvents} />

      {order.deliveryMethod === "PUDO_LOCKER" && order.pudoPin && (
        <div className="neon-card neon-border-pink mt-8 p-5 text-center">
          <h2 className="font-display text-xs font-bold uppercase tracking-widest text-fuchsia-400">
            Locker PIN & QR
          </h2>
          <p className="mt-2 text-xs text-white/50">
            Show this at the Pudo locker to drop off or collect.
          </p>
          <p className="neon-text-pink mt-4 font-mono text-4xl font-black tracking-widest">
            {order.pudoPin}
          </p>
          {order.pudoQrPayload && <LockerQrCode payload={order.pudoQrPayload} />}
        </div>
      )}

      {order.deliveryMethod === "STORE_DROP_OFF" && order.paidAt && (
        <p className="neon-border-cyan mt-8 rounded-xl p-4 text-xs text-white/60">
          Drop your items at: {order.storeDropOffLocation}
        </p>
      )}

      {addOns.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xs font-bold uppercase tracking-widest text-cyan-400">
            Add-ons
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {addOns.map((a) => (
              <li
                key={a}
                className="rounded-full border border-cyan-500/30 px-3 py-1 text-xs text-cyan-400/80"
              >
                {a.replace(/_/g, " ")}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-10 flex flex-wrap gap-4">
        {order.status === "AWAITING_PAYMENT" && (
          <Link href={`/checkout/${order.id}`} className="neon-btn neon-btn-pink">
            Complete Payment
          </Link>
        )}
        {["AWAITING_PAYMENT", "PENDING_PICKUP"].includes(order.status) && (
          <CancelOrderButton orderId={order.id} />
        )}
        <Link href="/orders" className="text-xs text-white/40 hover:text-cyan-400">
          ← All orders
        </Link>
      </div>
    </div>
  );
}
