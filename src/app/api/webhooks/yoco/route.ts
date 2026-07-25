import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { markOrderPaid } from "@/lib/orders/mark-paid";
import { updateOrderStatus } from "@/lib/orders/update-status";

function verifyYocoSignature(payload: string, signature: string | null): boolean {
  const secret = process.env.YOCO_WEBHOOK_SECRET;
  if (!secret) return true;
  if (!signature) return false;
  // Yoco may send raw secret or HMAC — accept exact match for dev; production: implement HMAC per Yoco docs
  return signature === secret || signature === `sha256=${secret}`;
}

/**
 * Yoco webhook — handles payment success/failure events.
 * Test stub: { orderId, status: "successful" | "failed", amountInCents?, paymentMethodId? }
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const sig = request.headers.get("x-yoco-signature");

  if (!verifyYocoSignature(rawBody, sig)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    orderId?: string;
    status?: string;
    amountInCents?: number;
    paymentMethodId?: string;
    id?: string;
    type?: string;
    payload?: { metadata?: { orderId?: string }; status?: string; amount?: number; id?: string };
  };

  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const orderId =
    body.orderId ??
    body.payload?.metadata?.orderId ??
    (body as { metadata?: { orderId?: string } }).metadata?.orderId;

  if (!orderId) {
    return NextResponse.json({ error: "orderId required" }, { status: 400 });
  }

  const status = body.status ?? body.payload?.status ?? body.type;
  const txId = body.id ?? body.payload?.id ?? `yoco_${Date.now()}`;
  const amount = body.amountInCents ?? body.payload?.amount;

  if (status === "successful" || status === "payment.succeeded" || status === "checkout.completed") {
    const result = await markOrderPaid({
      orderId,
      yocoTransactionId: txId,
      amountCents: amount,
      rawPayload: body,
      yocoPaymentMethodId: body.paymentMethodId ?? null,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
  } else if (status === "failed" || status === "payment.failed") {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (order && !order.paidAt) {
      await updateOrderStatus({
        orderId,
        status: "AWAITING_PAYMENT",
        actor: "system",
        notify: false,
        note: "Payment failed",
      });
      await prisma.payment.create({
        data: {
          orderId,
          yocoChargeId: txId,
          amountCents: order.totalCents,
          status: "failed",
          rawPayloadJson: rawBody,
        },
      });
    }
  }

  return NextResponse.json({ ok: true });
}
