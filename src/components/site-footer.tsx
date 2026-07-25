import Link from "next/link";
import { FLAGSHIP_DROP_OFF } from "@/lib/constants";

const footerLinks = {
  services: [
    { href: "/services", label: "All services" },
    { href: "/book?service=SNEAKER_CLEANING&billing=ONE_TIME", label: "Sneaker cleaning" },
    { href: "/book?service=SIGNATURE_GEAR_CLEANING&billing=ONE_TIME", label: "Signature gear" },
    { href: "/book?service=GEAR_LAUNDRY&billing=ONE_TIME", label: "Gear laundry" },
  ],
  company: [
    { href: "/pudo", label: "Pudo lockers" },
    { href: "/subscription", label: "Subscriptions" },
    { href: "/support", label: "Support" },
  ],
  account: [
    { href: "/signup", label: "Create account" },
    { href: "/login", label: "Log in" },
    { href: "/orders", label: "Track orders" },
  ],
};

export function SiteFooter() {
  return (
    <footer
      className="relative z-10 border-t border-cyan-500/20"
      style={{ background: "rgba(5, 5, 8, 0.9)" }}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="font-display text-sm font-bold uppercase tracking-widest text-white">
              Kama Shoetra
            </Link>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/40">
              Professional sneaker care delivered nationwide via Pudo lockers.
            </p>
            <p className="mt-3 text-xs text-white/30">{FLAGSHIP_DROP_OFF}</p>
          </div>

          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h3 className="font-display text-xs font-bold uppercase tracking-widest text-cyan-400">
                {section}
              </h3>
              <ul className="mt-4 flex flex-col gap-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-xs text-white/40 transition-colors hover:text-fuchsia-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-cyan-500/10 pt-8 sm:flex-row">
          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} Kama Shoetra
          </p>
          <div className="flex items-center gap-6 text-xs text-white/30">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-fuchsia-500 shadow-[0_0_6px_#ff00ff]" />
              Yoco
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#00ffff]" />
              Pudo
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
