import { ORDER_STATUSES } from "@/lib/domain";

const statusLabels: Record<string, string> = {
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PENDING_PICKUP: "Pending pickup",
  IN_CLEANING: "In cleaning",
  READY_FOR_COLLECTION: "Ready for collection",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

/** Customer-facing lifecycle steps (excludes internal states) */
const TRACKING_STEPS = [
  "PENDING_PICKUP",
  "IN_CLEANING",
  "READY_FOR_COLLECTION",
  "COMPLETED",
] as const;

type Event = {
  toStatus: string;
  createdAt: Date;
  note: string | null;
};

export function OrderTimeline({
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
    <div className="mt-8">
      <h2 className="font-display neon-text-cyan text-xs font-bold uppercase tracking-widest">
        Order Progress
      </h2>
      <ol className="mt-4 flex flex-col gap-0">
        {TRACKING_STEPS.map((step, i) => {
          const done = stepIndex >= i && currentStatus !== "CANCELLED";
          const active = currentStatus === step;
          const event = events.find((e) => e.toStatus === step);

          return (
            <li key={step} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    done
                      ? "neon-border-cyan text-cyan-400"
                      : "border border-white/20 text-white/30"
                  } ${active ? "animate-neon-pulse" : ""}`}
                >
                  {i + 1}
                </span>
                {i < TRACKING_STEPS.length - 1 && (
                  <div
                    className={`my-1 w-px flex-1 min-h-[2rem] ${
                      done ? "bg-cyan-500/50" : "bg-white/10"
                    }`}
                  />
                )}
              </div>
              <div className="pb-6">
                <p
                  className={`text-sm font-medium ${
                    done ? "text-white" : "text-white/40"
                  }`}
                >
                  {statusLabels[step] ?? step}
                </p>
                {event && (
                  <p className="mt-0.5 text-xs text-white/40">
                    {new Date(event.createdAt).toLocaleString("en-ZA", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                    {event.note ? ` · ${event.note}` : ""}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {currentStatus === "AWAITING_PAYMENT" && (
        <p className="text-xs text-white/40">
          Complete payment to begin the pickup process.
        </p>
      )}
      {currentStatus === "CANCELLED" && (
        <p className="neon-text-pink text-xs">This order was cancelled.</p>
      )}
    </div>
  );
}

export { statusLabels, TRACKING_STEPS, ORDER_STATUSES };
