/**
 * Postmark (email), Twilio (SMS), WhatsApp — logs all sends to NotificationLog.
 */

import { prisma } from "@/lib/prisma";

export type NotificationPrefs = {
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
};

export type NotifyUser = {
  id: string;
  email: string;
  phone: string | null;
  notificationPrefsJson?: string | null;
};

type Channel = "email" | "sms" | "whatsapp";

export function parseNotificationPrefs(json: string | null | undefined): NotificationPrefs {
  try {
    const parsed = JSON.parse(json ?? "{}") as Partial<NotificationPrefs>;
    return {
      email: parsed.email !== false,
      sms: parsed.sms !== false,
      whatsapp: parsed.whatsapp !== false,
    };
  } catch {
    return { email: true, sms: true, whatsapp: true };
  }
}

async function logNotification(input: {
  userId?: string;
  channel: Channel;
  template: string;
  recipient: string;
  status: "sent" | "skipped" | "failed";
  error?: string;
}) {
  try {
    await prisma.notificationLog.create({
      data: {
        userId: input.userId,
        channel: input.channel,
        template: input.template,
        recipient: input.recipient,
        status: input.status,
        error: input.error,
      },
    });
  } catch (err) {
    console.error("[notificationLog]", err);
  }
}

async function sendEmail(to: string, subject: string, body: string): Promise<boolean> {
  if (process.env.POSTMARK_SERVER_TOKEN && process.env.POSTMARK_FROM_EMAIL) {
    const res = await fetch("https://api.postmarkapp.com/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Postmark-Server-Token": process.env.POSTMARK_SERVER_TOKEN,
      },
      body: JSON.stringify({
        From: process.env.POSTMARK_FROM_EMAIL,
        To: to,
        Subject: subject,
        TextBody: body,
        HtmlBody: `<p>${body.replace(/\n/g, "<br/>")}</p>`,
      }),
    });
    return res.ok;
  }
  console.info(`[notify:email] ${subject} → ${to}\n${body}`);
  return true;
}

async function sendSms(to: string, body: string): Promise<boolean> {
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  ) {
    const auth = Buffer.from(
      `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`,
    ).toString("base64");
    const form = new URLSearchParams({
      To: to,
      From: process.env.TWILIO_FROM_NUMBER,
      Body: body,
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      },
    );
    return res.ok;
  }
  console.info(`[notify:sms] → ${to}\n${body}`);
  return true;
}

async function sendWhatsApp(to: string, body: string): Promise<boolean> {
  const phone = to.replace(/\s/g, "");
  const formatted = phone.startsWith("+") ? phone : `+${phone}`;

  // Twilio WhatsApp
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_WHATSAPP_FROM
  ) {
    const auth = Buffer.from(
      `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`,
    ).toString("base64");
    const form = new URLSearchParams({
      To: `whatsapp:${formatted}`,
      From: process.env.TWILIO_WHATSAPP_FROM,
      Body: body,
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      },
    );
    return res.ok;
  }

  // Meta Cloud API
  if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID) {
    const res = await fetch(
      `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: formatted.replace("+", ""),
          type: "text",
          text: { body },
        }),
      },
    );
    return res.ok;
  }

  console.info(`[notify:whatsapp] → ${formatted}\n${body}`);
  return true;
}

async function notifyUser(
  user: NotifyUser,
  template: string,
  subject: string,
  body: string,
) {
  const prefs = parseNotificationPrefs(user.notificationPrefsJson);

  if (prefs.email) {
    try {
      const ok = await sendEmail(user.email, subject, body);
      await logNotification({
        userId: user.id,
        channel: "email",
        template,
        recipient: user.email,
        status: ok ? "sent" : "failed",
      });
    } catch (err) {
      await logNotification({
        userId: user.id,
        channel: "email",
        template,
        recipient: user.email,
        status: "failed",
        error: String(err),
      });
    }
  } else {
    await logNotification({
      userId: user.id,
      channel: "email",
      template,
      recipient: user.email,
      status: "skipped",
    });
  }

  if (user.phone && prefs.sms) {
    try {
      const ok = await sendSms(user.phone, body);
      await logNotification({
        userId: user.id,
        channel: "sms",
        template,
        recipient: user.phone,
        status: ok ? "sent" : "failed",
      });
    } catch (err) {
      await logNotification({
        userId: user.id,
        channel: "sms",
        template,
        recipient: user.phone,
        status: "failed",
        error: String(err),
      });
    }
  }

  if (user.phone && prefs.whatsapp) {
    try {
      const ok = await sendWhatsApp(user.phone, body);
      await logNotification({
        userId: user.id,
        channel: "whatsapp",
        template,
        recipient: user.phone,
        status: ok ? "sent" : "failed",
      });
    } catch (err) {
      await logNotification({
        userId: user.id,
        channel: "whatsapp",
        template,
        recipient: user.phone,
        status: "failed",
        error: String(err),
      });
    }
  }
}

export async function notifyBookingConfirmation(user: NotifyUser, orderId: string) {
  const subject = "Kama Shoetra — booking received";
  const body = `Your booking ${orderId.slice(0, 8)}… is recorded. Complete payment to confirm at kama-shoetra.`;
  await notifyUser(user, "booking_confirmation", subject, body);
}

export async function notifyOrderPaid(
  user: NotifyUser,
  orderId: string,
  pudoPin: string | null,
) {
  const subject = `Order ${orderId.slice(0, 8)}… — payment received`;
  const pinLine = pudoPin ? ` Locker PIN: ${pudoPin}.` : "";
  const body = `Payment confirmed for order ${orderId.slice(0, 8)}…. Status: pending pickup.${pinLine}`;
  await notifyUser(user, "order_paid", subject, body);
}

export async function notifyOrderStatus(user: NotifyUser, orderId: string, statusLabel: string) {
  const subject = `Order ${orderId.slice(0, 8)}… — ${statusLabel}`;
  const body = `Your Kama Shoetra order is now: ${statusLabel}. Track progress in your account.`;
  await notifyUser(user, "order_status", subject, body);
}

export async function notifySubscriptionReminder(user: NotifyUser, nextBilling: Date) {
  const subject = "Kama Shoetra — subscription renewal";
  const body = `Your subscription renews on ${nextBilling.toLocaleDateString("en-ZA")}. Manage it in your account.`;
  await notifyUser(user, "subscription_reminder", subject, body);
}

export async function notifySubscriptionRenewed(user: NotifyUser, amountCents: number) {
  const subject = "Kama Shoetra — subscription renewed";
  const amount = (amountCents / 100).toFixed(2);
  const body = `Your monthly subscription was renewed (R${amount}). Thank you for choosing Kama Shoetra.`;
  await notifyUser(user, "subscription_renewed", subject, body);
}

export async function notifySupportReply(user: NotifyUser, subject: string, reply: string) {
  const emailSubject = `Re: ${subject}`;
  const body = `Kama Shoetra support replied:\n\n${reply}`;
  await notifyUser(user, "support_reply", emailSubject, body);
}
