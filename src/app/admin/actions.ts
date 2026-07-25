"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin";
import { ORDER_STATUSES } from "@/lib/domain";
import { updateOrderStatus } from "@/lib/orders/update-status";
import { notifySupportReply } from "@/lib/notifications";

const orderStatusZ = z.enum(ORDER_STATUSES as unknown as [string, ...string[]]);

const updateSchema = z.object({
  orderId: z.string().min(1),
  status: orderStatusZ,
  assignedStaffName: z.string().max(120).optional().nullable(),
});

export async function adminUpdateOrder(_prev: unknown, formData: FormData) {
  const session = await requireAdminSession();

  const parsed = updateSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
    assignedStaffName: emptyToNull(formData.get("assignedStaffName")),
  });

  if (!parsed.success) {
    return { error: "Invalid input." };
  }

  const { orderId, status, assignedStaffName } = parsed.data;

  await updateOrderStatus({
    orderId,
    status: status as (typeof ORDER_STATUSES)[number],
    actor: "admin",
    actorId: session.user?.id,
    assignedStaffName,
    notify: true,
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  return { ok: true };
}

const ticketSchema = z.object({
  ticketId: z.string().min(1),
  status: z.enum(["open", "in_progress", "closed"]),
  adminNote: z.string().max(5000).optional().nullable(),
  replyToCustomer: z.string().max(5000).optional().nullable(),
});

export async function adminUpdateSupportTicket(_prev: unknown, formData: FormData) {
  await requireAdminSession();

  const parsed = ticketSchema.safeParse({
    ticketId: formData.get("ticketId"),
    status: formData.get("status"),
    adminNote: emptyToNull(formData.get("adminNote")),
    replyToCustomer: emptyToNull(formData.get("replyToCustomer")),
  });

  if (!parsed.success) {
    return { error: "Invalid input." };
  }

  const ticket = await prisma.supportTicket.update({
    where: { id: parsed.data.ticketId },
    data: {
      status: parsed.data.status,
      adminNote: parsed.data.adminNote,
    },
    include: { user: true },
  });

  if (parsed.data.replyToCustomer && ticket.user) {
    await notifySupportReply(ticket.user, ticket.subject, parsed.data.replyToCustomer);
  }

  revalidatePath("/admin/support");
  return { ok: true };
}

function emptyToNull(v: FormDataEntryValue | null): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}
