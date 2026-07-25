import Link from "next/link";

const NAV = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/services", label: "Services", icon: "◎" },
  { href: "/book", label: "Book", icon: "👟" },
  { href: "/orders", label: "Orders", icon: "◉" },
] as const;

export function NeonBottomNav({ active }: { active?: string }) {
  return (
    <nav className="mt-8 flex items-center justify-around border-t border-cyan-500/20 pt-4">
      {NAV.map((item) => {
        const isActive = active === item.href || (active?.startsWith(item.href) && item.href !== "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 text-[10px] uppercase tracking-wider transition-colors ${
              isActive ? "text-cyan-400" : "text-white/40 hover:text-white/70"
            }`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm ${
                isActive
                  ? "neon-border-cyan bg-cyan-500/10"
                  : "border border-white/10"
              }`}
            >
              {item.icon}
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
