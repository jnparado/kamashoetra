"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelOrder } from "@/app/orders/actions";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const res = await cancelOrder(orderId);
          if (res.ok) router.refresh();
        })
      }
      className="neon-btn neon-btn-ghost text-xs disabled:opacity-50"
    >
      {pending ? "Cancelling…" : "Cancel Order"}
    </button>
  );
}
