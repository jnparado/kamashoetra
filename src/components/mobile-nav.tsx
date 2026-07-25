"use client";

import { useState } from "react";
import Link from "next/link";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";

export type NavLink = {
  href: string;
  label: string;
  highlight?: boolean;
  action?: "sign-out";
};

type MobileNavProps = {
  links: NavLink[];
  signOutAction?: () => Promise<void>;
};

export function MobileNav({ links, signOutAction }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-cyan-400 transition-colors hover:bg-cyan-500/10"
        aria-label="Open menu"
      >
        <MenuIcon className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <nav
            className="absolute right-0 top-0 flex h-full w-[min(100%,20rem)] flex-col"
            style={{
              background: "#050508",
              borderLeft: "2px solid #00ffff",
              boxShadow: "-0 0 30px rgba(0,255,255,0.3)",
            }}
          >
            <div className="flex h-16 items-center justify-between border-b border-cyan-500/20 px-4">
              <span className="font-display text-xs font-bold uppercase tracking-widest text-cyan-400">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-fuchsia-400 hover:bg-fuchsia-500/10"
                aria-label="Close menu"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <ul className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
              {links.map((link) => (
                <li key={link.href + link.label}>
                  {link.action === "sign-out" && signOutAction ? (
                    <form action={signOutAction}>
                      <button
                        type="submit"
                        className="font-display w-full rounded-xl px-4 py-3 text-left text-xs uppercase tracking-wider text-white/60 transition-colors hover:bg-cyan-500/10 hover:text-cyan-400"
                      >
                        {link.label}
                      </button>
                    </form>
                  ) : (
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={`font-display block rounded-xl px-4 py-3 text-xs uppercase tracking-wider transition-colors ${
                        link.highlight
                          ? "neon-btn-pink text-fuchsia-400"
                          : "text-white/60 hover:bg-cyan-500/10 hover:text-cyan-400"
                      }`}
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
