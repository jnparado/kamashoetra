"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updateOrderStatus } from "@/lib/orders/update-status";

export async function cancelSubscription(_prev?: unknown, _formData?: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Sign in required." };
  }

  await prisma.subscription.updateMany({
    where: { userId: session.user.id, status: { in: ["ACTIVE", "PAUSED", "PAST_DUE"] } },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      nextBillingAt: null,
    },
  });

  revalidatePath("/subscription");
  return { ok: true };
}

export async function pauseSubscription(_prev?: unknown, _formData?: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Sign in required." };
  }

  await prisma.subscription.updateMany({
    where: { userId: session.user.id, status: "ACTIVE" },
    data: { status: "PAUSED" },
  });

  revalidatePath("/subscription");
  return { ok: true };
}

export async function resumeSubscription(_prev?: unknown, _formData?: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Sign in required." };
  }

  const next = new Date();
  next.setMonth(next.getMonth() + 1);

  await prisma.subscription.updateMany({
    where: { userId: session.user.id, status: { in: ["PAUSED", "PAST_DUE"] } },
    data: {
      status: "ACTIVE",
      nextBillingAt: next,
      cancelledAt: null,
    },
  });

  revalidatePath("/subscription");
  return { ok: true };
}
