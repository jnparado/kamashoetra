import { prisma } from "@/lib/prisma";
import { AdminSupportTicketForm } from "@/components/admin/admin-support-ticket-form";

export default async function AdminSupportPage() {
  const tickets = await prisma.supportTicket.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { email: true, name: true } } },
  });

  return (
    <div>
      <h2 className="font-display neon-text-cyan text-sm font-bold uppercase tracking-widest">
        Support Tickets
      </h2>
      <p className="mt-2 text-xs text-white/50">
        Manage customer inquiries. Reply sends notifications via configured channels.
      </p>
      <ul className="mt-6 flex flex-col gap-4">
        {tickets.length === 0 ? (
          <li className="text-xs text-white/40">No tickets yet.</li>
        ) : (
          tickets.map((t) => (
            <li key={t.id} className="neon-card neon-border-cyan p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-white">{t.subject}</span>
                <span className="rounded-full border border-cyan-500/30 px-2 py-0.5 text-[10px] uppercase text-cyan-400">
                  {t.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-white/40">
                {t.user?.name ?? "Anonymous"} · {t.user?.email ?? "—"} ·{" "}
                {new Date(t.createdAt).toLocaleString("en-ZA")}
              </p>
              <p className="mt-3 whitespace-pre-wrap text-xs text-white/70">{t.message}</p>
              {t.adminNote && (
                <p className="mt-2 text-xs text-white/40">
                  <strong>Admin note:</strong> {t.adminNote}
                </p>
              )}
              <AdminSupportTicketForm
                ticketId={t.id}
                status={t.status}
                adminNote={t.adminNote}
              />
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
