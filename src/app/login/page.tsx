import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { NeonSneaker } from "@/components/ui/neon-sneaker";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to book sneaker cleaning and manage your orders.",
};

export default function LoginPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-16">
      <NeonSneaker className="mb-6 h-20 w-28 animate-float-sneaker" glow="mixed" />
      <h1 className="font-display neon-text-cyan text-xl font-black uppercase tracking-widest">
        Log In
      </h1>
      <div className="neon-divider mx-auto mt-3 max-w-xs" />
      <p className="mt-4 text-xs text-white/40">
        Access your account to book, track, and manage orders.
      </p>

      <div className="neon-phone-frame mt-8 w-full max-w-md">
        <div className="neon-phone-inner p-6">
          <Suspense fallback={<p className="text-xs text-white/40">Loading…</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>

      <p className="mt-6 text-xs text-white/30">
        <Link href="/" className="hover:text-cyan-400">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
