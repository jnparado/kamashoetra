import type { OrderStatus } from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import { notifyOrderStatus } from "@/lib/notifications";

export async function recordOrderStatusEvent(input: {
  orderId: string;
  fromStatus: string | null;
  toStatus: OrderStatus;
  actor?: "system" | "admin" | "customer";
  actorId?: string;
  note?: string;
}) {
  await prisma.orderStatusEvent.create({
    data: {
      orderId: input.orderId,
      fromStatus: input.fromStatus,
      toStatus: input.toStatus,
      actor: input.actor ?? "system",
      actorId: input.actorId,
      note: input.note,
    },
  });
}

export async function updateOrderStatus(input: {
  orderId: string;
  status: OrderStatus;
  actor?: "system" | "admin" | "customer";
  actorId?: string;
  assignedStaffName?: string | null;
  notify?: boolean;
  note?: string;
}) {
  const existing = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { user: true },
  });
  if (!existing) {
    throw new Error("Order not found");
  }

  if (existing.status === input.status && input.assignedStaffName === undefined) {
    return existing;
  }

  const order = await prisma.order.update({
    where: { id: input.orderId },
    data: {
      status: input.status,
      ...(input.assignedStaffName !== undefined
        ? { assignedStaffName: input.assignedStaffName }
        : {}),
    },
    include: { user: true },
  });

  if (existing.status !== input.status) {
    await recordOrderStatusEvent({
      orderId: input.orderId,
      fromStatus: existing.status,
      toStatus: input.status,
      actor: input.actor,
      actorId: input.actorId,
      note: input.note,
    });
  }

  if (input.notify !== false && existing.status !== input.status) {
    await notifyOrderStatus(
      order.user,
      order.id,
      input.status.replace(/_/g, " ").toLowerCase(),
    );
  }

  return order;
}
