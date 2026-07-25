"use server";

import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  ADD_ON_IDS,
  BILLING_MODELS,
  DELIVERY_METHODS,
  SERVICE_KINDS,
  SHOE_TYPES,
} from "@/lib/domain";
import { computePrice } from "@/lib/pricing";
import { FLAGSHIP_DROP_OFF } from "@/lib/constants";
import { notifyBookingConfirmation } from "@/lib/notifications";
import { recordOrderStatusEvent } from "@/lib/orders/update-status";

const createOrderSchema = z
  .object({
    serviceKind: z.enum(SERVICE_KINDS),
    billingModel: z.enum(BILLING_MODELS),
    shoeType: z.enum(SHOE_TYPES).optional().nullable(),
    addOns: z.array(z.enum(ADD_ON_IDS)),
    deliveryMethod: z.enum(DELIVERY_METHODS),
    pudoLockerId: z.string().optional().nullable(),
    pudoLockerName: z.string().optional().nullable(),
    pudoLockerAddress: z.string().optional().nullable(),
    pudoLat: z.number().optional().nullable(),
    pudoLng: z.number().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryMethod === "PUDO_LOCKER" && !data.pudoLockerId?.trim()) {
      ctx.addIssue({ code: "custom", message: "Select a Pudo locker.", path: ["pudoLockerId"] });
    }
  });

export type CreateOrderResult = { ok: true; orderId: string } | { ok: false; error: string };

export async function createOrder(input: unknown): Promise<CreateOrderResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "You must be signed in to book." };
  }

  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid booking details." };
  }

  const data = parsed.data;

  const activeSub = await prisma.subscription.findFirst({
    where: { userId: session.user.id, status: "ACTIVE" },
  });

  const price = computePrice({
    serviceKind: data.serviceKind,
    billingModel: data.billingModel,
    shoeType: data.shoeType,
    addOns: data.addOns,
    hasActiveSubscription: Boolean(activeSub) && data.billingModel === "ONE_TIME",
  });

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return { ok: false, error: "User not found." };
  }

  const order = await prisma.order.create({
    data: {
      userId: session.user.id,
      serviceKind: data.serviceKind,
      billingModel: data.billingModel,
      shoeType: data.billingModel === "SUBSCRIPTION_MONTHLY" ? null : data.shoeType ?? null,
      addOnsJson: JSON.stringify(data.billingModel === "SUBSCRIPTION_MONTHLY" ? [] : data.addOns),
      basePriceCents: price.basePriceCents,
      addOnsPriceCents: price.addOnsPriceCents,
      subscriptionDiscountCents: price.subscriptionDiscountCents,
      totalCents: price.totalCents,
      deliveryMethod: data.deliveryMethod,
      pudoLockerId: data.deliveryMethod === "PUDO_LOCKER" ? data.pudoLockerId : null,
      pudoLockerName: data.deliveryMethod === "PUDO_LOCKER" ? data.pudoLockerName : null,
      pudoLockerAddress: data.deliveryMethod === "PUDO_LOCKER" ? data.pudoLockerAddress : null,
      pudoLat: data.deliveryMethod === "PUDO_LOCKER" ? data.pudoLat ?? null : null,
      pudoLng: data.deliveryMethod === "PUDO_LOCKER" ? data.pudoLng ?? null : null,
      storeDropOffLocation: data.deliveryMethod === "STORE_DROP_OFF" ? FLAGSHIP_DROP_OFF : null,
      status: "AWAITING_PAYMENT",
    },
  });

  await recordOrderStatusEvent({
    orderId: order.id,
    fromStatus: null,
    toStatus: "AWAITING_PAYMENT",
    actor: "customer",
    actorId: session.user.id,
    note: "Order created",
  });

  await notifyBookingConfirmation(user, order.id);

  return { ok: true, orderId: order.id };
}
