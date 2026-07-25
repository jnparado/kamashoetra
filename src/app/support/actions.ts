"use server";

import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const ticketSchema = z.object({
  subject: z.string().min(3).max(200),
  message: z.string().min(10).max(5000),
});

export async function createSupportTicket(_prev: unknown, formData: FormData) {
  const session = await auth();
  const parsed = ticketSchema.safeParse({
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { error: "Please add a clear subject and message (10+ characters)." };
  }

  await prisma.supportTicket.create({
    data: {
      userId: session?.user?.id ?? null,
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
    },
  });

  revalidatePath("/admin/support");
  return { ok: true };
}
