import Link from "next/link";
import { auth } from "@/auth";
import { signOutAction } from "@/app/actions/auth";
import { MobileNav, type NavLink } from "@/components/mobile-nav";

function Logo() {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5">
      <span
        className="font-display flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black text-cyan-400 transition-transform group-hover:scale-105"
        style={{
          border: "2px solid #00ffff",
          boxShadow: "0 0 10px rgba(0,255,255,0.5)",
        }}
      >
        KS
      </span>
      <span className="font-display text-sm font-bold uppercase tracking-widest text-white">
        Kama Shoetra
      </span>
    </Link>
  );
}

const linkClass =
  "font-display text-xs uppercase tracking-wider text-white/50 transition-colors hover:text-cyan-400 hover:drop-shadow-[0_0_6px_rgba(0,255,255,0.6)]";

export async function SiteHeader() {
  const session = await auth();
  const adminEmails =
    process.env.ADMIN_EMAILS?.split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean) ?? [];
  const email = session?.user?.email?.toLowerCase();
  const showAdmin =
    session?.user &&
    (Boolean(session.user.isAdmin) ||
      (email !== undefined && adminEmails.includes(email)));

  const mobileLinks: NavLink[] = session?.user
    ? [
        { href: "/services", label: "Services" },
        { href: "/book", label: "Book" },
        { href: "/orders", label: "Orders" },
        { href: "/subscription", label: "Subscription" },
        { href: "/profile", label: "Profile" },
        { href: "/support", label: "Support" },
        ...(showAdmin ? [{ href: "/admin", label: "Admin", highlight: true }] : []),
        { href: "#", label: "Sign out", action: "sign-out" as const },
      ]
    : [
        { href: "/services", label: "Services" },
        { href: "/support", label: "Support" },
        { href: "/login", label: "Log in" },
        { href: "/signup", label: "Sign up", highlight: true },
      ];

  return (
    <header
      className="sticky top-0 z-40 border-b border-cyan-500/20 backdrop-blur-lg"
      style={{ background: "rgba(5, 5, 8, 0.85)" }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/services" className={`rounded-lg px-3 py-2 ${linkClass}`}>
            Services
          </Link>
          <Link href="/support" className={`rounded-lg px-3 py-2 ${linkClass}`}>
            Support
          </Link>

          {session?.user ? (
            <>
              <span className="mx-2 h-4 w-px bg-cyan-500/20" />
              <Link href="/book" className={`rounded-lg px-3 py-2 ${linkClass}`}>
                Book
              </Link>
              <Link href="/orders" className={`rounded-lg px-3 py-2 ${linkClass}`}>
                Orders
              </Link>
              <Link href="/profile" className={`rounded-lg px-3 py-2 ${linkClass}`}>
                Profile
              </Link>
              {showAdmin && (
                <Link href="/admin" className="rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wider text-fuchsia-400">
                  Admin
                </Link>
              )}
              <form action={signOutAction} className="ml-1 inline">
                <button type="submit" className={`rounded-lg px-3 py-2 ${linkClass}`}>
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <span className="mx-2 h-4 w-px bg-cyan-500/20" />
              <Link href="/login" className={`rounded-lg px-3 py-2 ${linkClass}`}>
                Log in
              </Link>
              <Link href="/signup" className="neon-btn neon-btn-pink ml-1 px-4 py-2 text-xs">
                Sign up
              </Link>
            </>
          )}
        </nav>

        <MobileNav links={mobileLinks} signOutAction={signOutAction} />
      </div>
    </header>
  );
}
