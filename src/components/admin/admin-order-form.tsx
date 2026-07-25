"use client";

import { useActionState } from "react";
import { adminUpdateOrder } from "@/app/admin/actions";
import { ORDER_STATUSES } from "@/lib/domain";

const labels: Record<string, string> = {
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PENDING_PICKUP: "Pending pickup",
  IN_CLEANING: "In cleaning",
  READY_FOR_COLLECTION: "Ready for collection",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function AdminOrderForm({
  orderId,
  status,
  assignedStaffName,
}: {
  orderId: string;
  status: string;
  assignedStaffName: string | null;
}) {
  const [state, formAction, pending] = useActionState(adminUpdateOrder, {} as { ok?: boolean; error?: string });

  return (
    <form action={formAction} className="mt-4 flex max-w-md flex-col gap-4">
      <input type="hidden" name="orderId" value={orderId} />
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
          Saved. Customer notified if email/SMS is configured.
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="status" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={status}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {labels[s] ?? s}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="assignedStaffName" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Assigned staff
        </label>
        <input
          id="assignedStaffName"
          name="assignedStaffName"
          type="text"
          defaultValue={assignedStaffName ?? ""}
          placeholder="Name or initials"
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-fit rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
