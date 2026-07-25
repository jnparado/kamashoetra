import { NextResponse } from "next/server";
import { markOrderPaid } from "@/lib/orders/mark-paid";

/**
 * Dev / fallback Yoco success handler.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");
  if (!orderId) {
    return NextResponse.redirect(new URL("/orders", url.origin));
  }

  const result = await markOrderPaid({
    orderId,
    yocoTransactionId: `yoco_mock_${orderId.slice(0, 8)}_${Date.now()}`,
  });

  if (!result.ok) {
    return NextResponse.redirect(new URL(`/checkout/${orderId}?error=payment`, url.origin));
  }

  return NextResponse.redirect(new URL(`/orders/${orderId}?paid=1`, url.origin));
}
