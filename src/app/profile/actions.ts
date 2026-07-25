"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().max(120).nullable(),
  phone: z.string().max(40).nullable(),
  addressLine1: z.string().max(200).nullable(),
  addressLine2: z.string().max(200).nullable(),
  city: z.string().max(120).nullable(),
  postalCode: z.string().max(20).nullable(),
  country: z.string().max(80).nullable(),
  paymentPreference: z.enum(["pay_per_order", "yoco_saved"]).nullable(),
  yocoPaymentMethodId: z.string().max(200).nullable(),
  notifyEmail: z.boolean().optional(),
  notifySms: z.boolean().optional(),
  notifyWhatsapp: z.boolean().optional(),
});

export type ProfileActionState = {
  ok?: boolean;
  error?: string;
  name?: string | null;
};

export async function updateProfile(
  _prev: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be signed in." };
  }

  const paymentRaw = String(formData.get("paymentPreference") ?? "");
  const paymentPreference =
    paymentRaw === "pay_per_order" || paymentRaw === "yoco_saved" ? paymentRaw : null;

  const notificationPrefsJson = JSON.stringify({
    email: formData.get("notifyEmail") === "on",
    sms: formData.get("notifySms") === "on",
    whatsapp: formData.get("notifyWhatsapp") === "on",
  });

  const raw = {
    name: emptyToNull(formData.get("name")),
    phone: emptyToNull(formData.get("phone")),
    addressLine1: emptyToNull(formData.get("addressLine1")),
    addressLine2: emptyToNull(formData.get("addressLine2")),
    city: emptyToNull(formData.get("city")),
    postalCode: emptyToNull(formData.get("postalCode")),
    country: emptyToNull(formData.get("country")),
    yocoPaymentMethodId: emptyToNull(formData.get("yocoPaymentMethodId")),
  };

  const parsed = profileSchema.safeParse({
    ...raw,
    paymentPreference,
  });

  if (!parsed.success) {
    return { error: "Please check your inputs." };
  }

  const country = parsed.data.country ?? "ZA";

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      addressLine1: parsed.data.addressLine1,
      addressLine2: parsed.data.addressLine2,
      city: parsed.data.city,
      postalCode: parsed.data.postalCode,
      country,
      paymentPreference: parsed.data.paymentPreference,
      yocoPaymentMethodId: parsed.data.yocoPaymentMethodId,
      notificationPrefsJson,
    },
  });

  revalidatePath("/profile");
  return { ok: true, name: parsed.data.name };
}

function emptyToNull(v: FormDataEntryValue | null): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}
