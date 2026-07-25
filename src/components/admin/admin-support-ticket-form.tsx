"use client";

import { useActionState } from "react";
import { adminUpdateSupportTicket } from "@/app/admin/actions";

export function AdminSupportTicketForm({
  ticketId,
  status,
  adminNote,
}: {
  ticketId: string;
  status: string;
  adminNote: string | null;
}) {
  const [state, action, pending] = useActionState(adminUpdateSupportTicket, {} as { ok?: boolean; error?: string });

  return (
    <form action={action} className="mt-4 flex flex-col gap-3 border-t border-cyan-500/20 pt-4">
      {(state as { error?: string })?.error && (
        <p className="text-xs text-fuchsia-400">{(state as { error?: string }).error}</p>
      )}
      {(state as { ok?: boolean })?.ok && (
        <p className="text-xs text-cyan-400">Ticket updated.</p>
      )}
      <input type="hidden" name="ticketId" value={ticketId} />
      <div className="flex flex-wrap gap-3">
        <select name="status" defaultValue={status} className="neon-input w-auto text-xs">
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="closed">Closed</option>
        </select>
        <button type="submit" disabled={pending} className="neon-btn neon-btn-cyan px-4 py-2 text-xs">
          {pending ? "Saving…" : "Update status"}
        </button>
      </div>
      <textarea
        name="adminNote"
        defaultValue={adminNote ?? ""}
        placeholder="Internal admin note"
        rows={2}
        className="neon-input text-xs"
      />
      <textarea
        name="replyToCustomer"
        placeholder="Reply to customer (sends email/SMS/WhatsApp)"
        rows={3}
        className="neon-input text-xs"
      />
    </form>
  );
}
