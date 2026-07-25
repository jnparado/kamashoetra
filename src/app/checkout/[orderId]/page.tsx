import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { buildHostedCheckoutUrl } from "@/lib/yoco-checkout";
import { formatZAR } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete payment with Yoco.",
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

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ cancelled?: string }>;
}) {
  const { orderId } = await params;
  const sp = await searchParams;
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/checkout/${orderId}`);
  }

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
  });
  if (!order) {
    redirect("/orders");
  }
  if (order.status !== "AWAITING_PAYMENT") {
    redirect(`/orders/${orderId}`);
  }

  const payUrl = await buildHostedCheckoutUrl(orderId);

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Checkout</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Review your total, then pay securely with Yoco (hosted checkout when keys are configured).
      </p>

      {sp.cancelled && (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          Payment was cancelled. You can try again below.
        </p>
      )}

      <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-zinc-500">Order</dt>
            <dd className="font-mono text-xs">{order.id}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-zinc-500">Status</dt>
            <dd>{statusLabels[order.status] ?? order.status}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-zinc-100 pt-3 text-base font-semibold dark:border-zinc-800">
            <dt>Total due</dt>
            <dd>{formatZAR(order.totalCents)}</dd>
          </div>
        </dl>

        <a
          href={payUrl}
          className="mt-6 flex w-full items-center justify-center rounded-full bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600"
        >
          Pay with Yoco
        </a>
        <p className="mt-3 text-center text-xs text-zinc-500">
          Development uses a mock success URL unless Yoco keys are set — see <code className="font-mono">env.example</code>.
        </p>
      </div>

      <p className="mt-8 text-center text-sm text-zinc-500">
        <Link href={`/orders/${orderId}`} className="hover:text-zinc-800 dark:hover:text-zinc-300">
          Order details
        </Link>
        {" · "}
        <Link href="/book" className="hover:text-zinc-800 dark:hover:text-zinc-300">
          Edit booking
        </Link>
      </p>
    </div>
  );
}
