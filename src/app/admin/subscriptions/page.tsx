import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/pricing";

export default async function AdminSubscriptionsPage() {
  const subs = await prisma.subscription.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true, name: true } } },
    take: 100,
  });

  const counts = {
    active: subs.filter((s) => s.status === "ACTIVE").length,
    paused: subs.filter((s) => s.status === "PAUSED").length,
    pastDue: subs.filter((s) => s.status === "PAST_DUE").length,
    cancelled: subs.filter((s) => s.status === "CANCELLED").length,
  };

  return (
    <div>
      <h2 className="font-display neon-text-pink text-sm font-bold uppercase tracking-widest">
        Subscriptions
      </h2>
      <div className="mt-4 flex flex-wrap gap-3 text-xs">
        {Object.entries(counts).map(([k, v]) => (
          <span key={k} className="neon-border-cyan rounded-full px-3 py-1 text-cyan-400">
            {k}: {v}
          </span>
        ))}
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {subs.length === 0 ? (
          <li className="text-xs text-white/40">No subscriptions yet.</li>
        ) : (
          subs.map((s) => (
            <li key={s.id} className="neon-card neon-border-mixed p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-white">{s.user.name ?? s.user.email}</span>
                <span className="text-xs uppercase text-fuchsia-400">{s.status}</span>
              </div>
              <p className="mt-1 text-xs text-white/40">{s.user.email}</p>
              <dl className="mt-3 grid gap-1 text-xs">
                <div className="flex justify-between">
                  <dt className="text-white/40">Monthly</dt>
                  <dd className="text-cyan-400">{formatZAR(s.monthlyPriceCents)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-white/40">Next billing</dt>
                  <dd className="text-white/70">
                    {s.nextBillingAt
                      ? new Date(s.nextBillingAt).toLocaleDateString("en-ZA")
                      : "—"}
                  </dd>
                </div>
                {s.yocoSubscriptionRef && (
                  <div className="flex justify-between">
                    <dt className="text-white/40">Yoco ref</dt>
                    <dd className="font-mono text-[10px] text-white/50">{s.yocoSubscriptionRef}</dd>
                  </div>
                )}
              </dl>
            </li>
          ))
        )}
      </ul>

      <p className="mt-6 text-xs text-white/30">
        Billing cron: <code className="text-cyan-400">GET /api/cron/billing</code> with{" "}
        <code className="text-cyan-400">Authorization: Bearer CRON_SECRET</code>
      </p>
      <Link href="/admin" className="mt-4 inline-block text-xs text-white/40 hover:text-cyan-400">
        ← Admin overview
      </Link>
    </div>
  );
}
