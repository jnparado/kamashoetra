import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  notifySubscriptionReminder,
  notifySubscriptionRenewed,
} from "@/lib/notifications";
import { SUBSCRIPTION_MONTHLY_CENTS } from "@/lib/pricing";

/**
 * Subscription billing cron — call daily via Vercel Cron or external scheduler.
 * Authorization: Bearer CRON_SECRET
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const reminderWindow = new Date();
  reminderWindow.setDate(reminderWindow.getDate() + 3);

  const results = { renewed: 0, pastDue: 0, reminders: 0 };

  // Send renewal reminders 3 days before billing
  const upcoming = await prisma.subscription.findMany({
    where: {
      status: "ACTIVE",
      nextBillingAt: { lte: reminderWindow, gt: now },
    },
    include: { user: true },
  });

  for (const sub of upcoming) {
    if (sub.nextBillingAt) {
      await notifySubscriptionReminder(sub.user, sub.nextBillingAt);
      results.reminders++;
    }
  }

  // Process due renewals
  const due = await prisma.subscription.findMany({
    where: {
      status: "ACTIVE",
      nextBillingAt: { lte: now },
    },
    include: { user: true },
  });

  for (const sub of due) {
    const amount = sub.monthlyPriceCents || SUBSCRIPTION_MONTHLY_CENTS;
    const txId = `sub_renew_${sub.id}_${Date.now()}`;

    // When Yoco token exists, charge saved payment method via Yoco API (placeholder)
    const charged = await chargeSubscription(sub.user.yocoPaymentMethodId, amount, sub.id);

    if (charged) {
      const next = new Date();
      next.setMonth(next.getMonth() + 1);
      await prisma.subscription.update({
        where: { id: sub.id },
        data: { nextBillingAt: next, status: "ACTIVE" },
      });
      await notifySubscriptionRenewed(sub.user, amount);
      results.renewed++;
    } else {
      await prisma.subscription.update({
        where: { id: sub.id },
        data: { status: "PAST_DUE" },
      });
      results.pastDue++;
    }

    // Log renewal attempt as a payment record on latest order or standalone
    console.info(`[billing] sub ${sub.id} tx ${txId} charged=${charged}`);
  }

  return NextResponse.json({ ok: true, ...results });
}

async function chargeSubscription(
  paymentMethodId: string | null | undefined,
  amountCents: number,
  subscriptionId: string,
): Promise<boolean> {
  if (!paymentMethodId || !process.env.YOCO_SECRET_KEY) {
    // Dev mode: auto-succeed renewals
    return process.env.NODE_ENV !== "production";
  }

  try {
    const res = await fetch("https://payments.yoco.com/api/charges", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.YOCO_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountCents,
        currency: "ZAR",
        token: paymentMethodId,
        metadata: { subscriptionId },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
