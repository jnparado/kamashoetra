/**
 * Yoco Hosted Checkout — wire YOCO_SECRET_KEY / public key per Yoco docs.
 * Without keys, redirects through a dev-only mock success route.
 */

import { headers } from "next/headers";

export function isYocoConfigured(): boolean {
  return Boolean(process.env.YOCO_SECRET_KEY?.trim() && process.env.NEXT_PUBLIC_YOCO_PUBLIC_KEY?.trim());
}

export async function buildHostedCheckoutUrl(orderId: string): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  const origin = `${proto}://${host}`;

  if (!isYocoConfigured()) {
    return `${origin}/api/checkout/mock-success?orderId=${encodeURIComponent(orderId)}`;
  }

  // Placeholder: replace with Yoco Hosted Checkout session creation (server-side)
  const successUrl = `${origin}/orders/${orderId}?paid=1`;
  const cancelUrl = `${origin}/checkout/${orderId}?cancelled=1`;
  const params = new URLSearchParams({
    orderId,
    successUrl,
    cancelUrl,
  });
  return `${origin}/api/yoco/create-session?${params.toString()}`;
}
