"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updateOrderStatus } from "@/lib/orders/update-status";

export async function cancelOrder(orderId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Sign in required." };
  }

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
  });

  if (!order) {
    return { error: "Order not found." };
  }

  if (!["AWAITING_PAYMENT", "PENDING_PICKUP"].includes(order.status)) {
    return { error: "This order cannot be cancelled." };
  }

  await updateOrderStatus({
    orderId,
    status: "CANCELLED",
    actor: "customer",
    actorId: session.user.id,
    notify: true,
    note: "Cancelled by customer",
  });

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  return { ok: true };
}
