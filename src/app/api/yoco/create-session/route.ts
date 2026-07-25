import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isYocoConfigured } from "@/lib/yoco-checkout";

/**
 * Creates a Yoco Hosted Checkout session and redirects to Yoco.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");
  const successUrl =
    url.searchParams.get("successUrl") ?? `${url.origin}/orders/${orderId}?paid=1`;
  const cancelUrl =
    url.searchParams.get("cancelUrl") ?? `${url.origin}/checkout/${orderId}?cancelled=1`;

  if (!orderId) {
    return NextResponse.redirect(new URL("/orders", url.origin));
  }

  if (!isYocoConfigured()) {
    return NextResponse.redirect(
      new URL(`/api/checkout/mock-success?orderId=${encodeURIComponent(orderId)}`, url.origin),
    );
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== "AWAITING_PAYMENT") {
    return NextResponse.redirect(new URL(`/orders/${orderId}`, url.origin));
  }

  try {
    const res = await fetch("https://payments.yoco.com/api/checkouts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.YOCO_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: order.totalCents,
        currency: "ZAR",
        cancelUrl,
        successUrl,
        metadata: { orderId: order.id },
        clientReferenceId: order.id,
      }),
    });

    if (!res.ok) {
      console.error("[yoco] checkout failed", await res.text());
      return NextResponse.redirect(
        new URL(`/api/checkout/mock-success?orderId=${encodeURIComponent(orderId)}`, url.origin),
      );
    }

    const data = (await res.json()) as { redirectUrl?: string; url?: string };
    const redirectUrl = data.redirectUrl ?? data.url;
    if (!redirectUrl) {
      throw new Error("No redirect URL from Yoco");
    }

    return NextResponse.redirect(redirectUrl);
  } catch (err) {
    console.error("[yoco] create-session error", err);
    return NextResponse.redirect(
      new URL(`/api/checkout/mock-success?orderId=${encodeURIComponent(orderId)}`, url.origin),
    );
  }
}
