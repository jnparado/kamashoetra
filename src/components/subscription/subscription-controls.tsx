"use client";

import { useActionState } from "react";
import {
  cancelSubscription,
  pauseSubscription,
  resumeSubscription,
} from "@/app/subscription/actions";

export function SubscriptionControls({ status }: { status: string }) {
  const [cancelState, cancelAction, cancelPending] = useActionState(cancelSubscription, {} as { ok?: boolean; error?: string });
  const [pauseState, pauseAction, pausePending] = useActionState(pauseSubscription, {} as { ok?: boolean; error?: string });
  const [resumeState, resumeAction, resumePending] = useActionState(resumeSubscription, {} as { ok?: boolean; error?: string });

  if (status === "CANCELLED") {
    return (
      <p className="mt-6 text-xs text-white/40">
        Subscription cancelled. Book a monthly plan from{" "}
        <a href="/services" className="text-cyan-400 hover:underline">
          services
        </a>{" "}
        to start again.
      </p>
    );
  }

  if (status === "PAUSED" || status === "PAST_DUE") {
    return (
      <div className="mt-6 flex flex-col gap-3 border-t border-cyan-500/20 pt-6">
        <p className="text-xs text-white/50">
          {status === "PAST_DUE"
            ? "Payment failed on last renewal. Update your payment method and resume."
            : "Subscription is paused. Resume to continue monthly billing."}
        </p>
        {(resumeState as { error?: string })?.error && (
          <p className="text-xs text-fuchsia-400">{(resumeState as { error?: string }).error}</p>
        )}
        <div className="flex flex-wrap gap-2">
          <form action={resumeAction}>
            <button type="submit" disabled={resumePending} className="neon-btn neon-btn-cyan text-xs">
              {resumePending ? "Resuming…" : "Resume Subscription"}
            </button>
          </form>
          <form action={cancelAction}>
            <button type="submit" disabled={cancelPending} className="neon-btn neon-btn-ghost text-xs">
              {cancelPending ? "Cancelling…" : "Cancel"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (status !== "ACTIVE") {
    return (
      <p className="mt-6 text-xs text-white/40">
        No active subscription.{" "}
        <a href="/services" className="text-cyan-400 hover:underline">
          Browse services
        </a>
      </p>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-3 border-t border-cyan-500/20 pt-6">
      {((cancelState as { error?: string })?.error ||
        (pauseState as { error?: string })?.error) && (
        <p className="text-xs text-fuchsia-400">
          {(cancelState as { error?: string })?.error ??
            (pauseState as { error?: string })?.error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <form action={pauseAction}>
          <button type="submit" disabled={pausePending} className="neon-btn neon-btn-ghost text-xs">
            {pausePending ? "Pausing…" : "Pause"}
          </button>
        </form>
        <form action={cancelAction}>
          <button type="submit" disabled={cancelPending} className="neon-btn neon-btn-pink text-xs">
            {cancelPending ? "Cancelling…" : "Cancel Subscription"}
          </button>
        </form>
      </div>
      <p className="text-[10px] text-white/30">
        Auto-billing runs monthly via Yoco. Manage payment method in your profile.
      </p>
    </div>
  );
}
