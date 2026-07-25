import Link from "next/link";

export function NeonMobileHeader({ title }: { title?: string }) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-display rounded-full border border-cyan-500/40 px-2.5 py-0.5 text-[10px] font-bold text-cyan-400">
            220
          </span>
          <Link href="/" className="font-display text-lg font-bold lowercase tracking-wide text-white">
            pudo
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#00ffff]" />
          <span className="h-2 w-2 rounded-full bg-fuchsia-500 shadow-[0_0_6px_#ff00ff]" />
          <span className="font-display text-[10px] text-amber-400">+9</span>
        </div>
      </div>
      {title && (
        <h1 className="font-display neon-text-pink mt-6 text-xl font-black uppercase leading-tight tracking-wide">
          {title}
        </h1>
      )}
    </div>
  );
}

export function NeonMobileShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-8 sm:py-10">
      <div className="neon-phone-frame">
        <div className="neon-phone-inner p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
