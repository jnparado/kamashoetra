import { TRACKING_STEPS, statusLabels } from "@/components/orders/order-timeline";

type Event = {
  toStatus: string;
  createdAt: Date;
  note: string | null;
};

const PROGRESS_MAP: Record<string, number> = {
  PENDING_PICKUP: 25,
  IN_CLEANING: 55,
  READY_FOR_COLLECTION: 85,
  COMPLETED: 100,
};

export function OrderTrackingCards({
  currentStatus,
  events,
}: {
  currentStatus: string;
  events: Event[];
}) {
  const stepIndex = TRACKING_STEPS.indexOf(
    currentStatus as (typeof TRACKING_STEPS)[number],
  );

  return (
    <div className="mt-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <h2 className="font-display neon-text-pink text-lg font-black uppercase tracking-wide">
          Track Your Order
        </h2>
      </div>

      <ol className="flex flex-col gap-3">
        {TRACKING_STEPS.map((step, i) => {
          const done = stepIndex >= i && currentStatus !== "CANCELLED";
          const active = currentStatus === step;
          const event = events.find((e) => e.toStatus === step);
          const progress = PROGRESS_MAP[step] ?? 0;

          return (
            <li
              key={step}
              className={`relative overflow-hidden rounded-2xl border px-4 py-3.5 transition-all ${
                active
                  ? "border-fuchsia-500/60 bg-gradient-to-r from-fuchsia-900/60 to-fuchsia-950/40 shadow-[0_0_20px_rgba(255,0,255,0.25)]"
                  : done
                    ? "neon-border-cyan border-cyan-500/40 bg-cyan-950/20"
                    : "border-white/10 bg-black/40"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <p
                    className={`font-display text-xs font-bold uppercase tracking-wider ${
                      active ? "text-white" : done ? "text-cyan-300" : "text-white/40"
                    }`}
                  >
                    {statusLabels[step] ?? step}
                  </p>
                  {event && (
                    <p className="mt-1 text-[10px] text-white/40">
                      {new Date(event.createdAt).toLocaleString("en-ZA", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </p>
                  )}
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                    active
                      ? "bg-fuchsia-500 text-white shadow-[0_0_12px_#ff00ff]"
                      : done
                        ? "border-2 border-cyan-400 text-cyan-400"
                        : "border border-white/20 text-white/30"
                  }`}
                >
                  {active ? progress : i + 1}
                </span>
              </div>
              {(active || done) && (
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/50">
                  <div
                    className={`h-full rounded-full transition-all ${
                      active
                        ? "bg-gradient-to-r from-fuchsia-500 to-pink-400 shadow-[0_0_8px_#ff00ff]"
                        : "bg-gradient-to-r from-cyan-500 to-cyan-300"
                    }`}
                    style={{ width: `${active ? progress : 100}%` }}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {currentStatus === "AWAITING_PAYMENT" && (
        <p className="text-center text-xs text-white/40">Complete payment to start tracking.</p>
      )}
      {currentStatus === "CANCELLED" && (
        <p className="neon-text-pink text-center text-xs">Order cancelled.</p>
      )}
    </div>
  );
}
