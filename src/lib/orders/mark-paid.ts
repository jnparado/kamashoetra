import { prisma } from "@/lib/prisma";
import { createLockerReservation } from "@/lib/pudo";
import { notifyOrderPaid, notifyBookingConfirmation } from "@/lib/notifications";
import { recordOrderStatusEvent } from "@/lib/orders/update-status";
import { SUBSCRIPTION_MONTHLY_CENTS } from "@/lib/pricing";

export type MarkOrderPaidInput = {
  orderId: string;
  yocoTransactionId: string;
  amountCents?: number;
  rawPayload?: unknown;
  yocoPaymentMethodId?: string | null;
};

export type MarkOrderPaidResult =
  | { ok: true; alreadyPaid: boolean }
  | { ok: false; error: string };

/**
 * Idempotent post-payment handler — used by mock success, Yoco webhook, and subscription billing.
 */
export async function markOrderPaid(input: MarkOrderPaidInput): Promise<MarkOrderPaidResult> {
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { user: true },
  });

  if (!order) {
    return { ok: false, error: "Order not found" };
  }

  if (order.paidAt) {
    return { ok: true, alreadyPaid: true };
  }

  if (input.amountCents != null && input.amountCents !== order.totalCents) {
    return { ok: false, error: "Payment amount mismatch" };
  }

  const estimated = new Date();
  estimated.setDate(estimated.getDate() + 3);

  let pudoQr: string | null = null;
  let pudoPin: string | null = null;
  let pudoReservationId: string | null = null;

  if (order.deliveryMethod === "PUDO_LOCKER" && order.pudoLockerId) {
    try {
      const res = await createLockerReservation(order.pudoLockerId, order.id);
      pudoQr = res.qrPayload;
      pudoPin = res.pin;
      pudoReservationId = res.reservationId ?? null;
    } catch (err) {
      console.error("[markOrderPaid] Pudo reservation failed:", err);
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.create({
      data: {
        orderId: order.id,
        yocoChargeId: input.yocoTransactionId,
        amountCents: order.totalCents,
        status: "successful",
        rawPayloadJson: input.rawPayload ? JSON.stringify(input.rawPayload) : null,
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "PENDING_PICKUP",
        paidAt: new Date(),
        yocoTransactionId: input.yocoTransactionId,
        estimatedCompletionAt: estimated,
        pudoQrPayload: pudoQr,
        pudoPin,
        pudoReservationId,
      },
    });

    if (order.billingModel === "SUBSCRIPTION_MONTHLY") {
      const next = new Date();
      next.setMonth(next.getMonth() + 1);
      await tx.subscription.upsert({
        where: { userId: order.userId },
        create: {
          userId: order.userId,
          status: "ACTIVE",
          monthlyPriceCents: order.totalCents || SUBSCRIPTION_MONTHLY_CENTS,
          nextBillingAt: next,
          yocoSubscriptionRef: `sub_${input.yocoTransactionId}`,
        },
        update: {
          status: "ACTIVE",
          monthlyPriceCents: order.totalCents || SUBSCRIPTION_MONTHLY_CENTS,
          nextBillingAt: next,
          yocoSubscriptionRef: `sub_${input.yocoTransactionId}`,
          cancelledAt: null,
        },
      });
    }

    if (input.yocoPaymentMethodId) {
      await tx.user.update({
        where: { id: order.userId },
        data: { yocoPaymentMethodId: input.yocoPaymentMethodId },
      });
    }
  });

  await recordOrderStatusEvent({
    orderId: order.id,
    fromStatus: order.status,
    toStatus: "PENDING_PICKUP",
    actor: "system",
    note: "Payment received",
  });

  await notifyOrderPaid(order.user, order.id, pudoPin);
  await notifyBookingConfirmation(order.user, order.id);

  return { ok: true, alreadyPaid: false };
}
