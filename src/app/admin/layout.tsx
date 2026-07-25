import Link from "next/link";
import { requireAdminSession } from "@/lib/admin";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminSession();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Admin</h1>
        <nav className="flex flex-wrap gap-4 text-sm">
          <Link href="/admin" className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
            Overview
          </Link>
          <Link
            href="/admin/orders"
            className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Orders
          </Link>
          <Link
            href="/admin/subscriptions"
            className="font-display text-xs uppercase tracking-wider text-white/50 hover:text-cyan-400"
          >
            Subscriptions
          </Link>
          <Link
            href="/admin/support"
            className="font-display text-xs uppercase tracking-wider text-white/50 hover:text-cyan-400"
          >
            Support
          </Link>
          <Link href="/" className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300">
            Exit →
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
