import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/pricing";
import { SubscriptionControls } from "@/components/subscription/subscription-controls";

export const metadata: Metadata = {
  title: "Subscription model",
  description: "Manage your Kama Shoetra monthly plan, renewals, and auto-billing.",
};

const statusLabels: Record<string, string> = {
  ACTIVE: "Active",
  PAUSED: "Paused",
  CANCELLED: "Cancelled",
  PAST_DUE: "Past due",
};

export default async function SubscriptionPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/subscription");
  }

  const sub = await prisma.subscription.findUnique({
    where: { userId: session.user.id },
  });

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Subscription</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Monthly plans bundle discounted cleaning and help cover Pudo delivery. Auto-billing uses your saved Yoco
        method when configured.
      </p>

      {!sub ? (
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
          You do not have an active subscription.{" "}
          <Link href="/services" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
            Start from services
          </Link>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Status</dt>
              <dd className="font-medium">{statusLabels[sub.status] ?? sub.status}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Monthly</dt>
              <dd>{formatZAR(sub.monthlyPriceCents)}</dd>
            </div>
            {sub.nextBillingAt && (
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Next billing</dt>
                <dd>
                  {new Date(sub.nextBillingAt).toLocaleString("en-ZA", {
                    dateStyle: "medium",
                  })}
                </dd>
              </div>
            )}
            {sub.yocoSubscriptionRef && (
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Yoco ref</dt>
                <dd className="font-mono text-xs break-all">{sub.yocoSubscriptionRef}</dd>
              </div>
            )}
          </dl>
          <SubscriptionControls status={sub.status} />
        </div>
      )}
    </div>
  );
}
