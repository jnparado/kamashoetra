"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/profile";
  const error = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
      callbackUrl,
    });
    setLoading(false);
    if (res?.error) {
      setMessage("Invalid email or password.");
      return;
    }
    if (res?.url) {
      window.location.href = res.url;
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {(error === "CredentialsSignin" || message) && (
        <p className="neon-border-pink rounded-xl px-3 py-2 text-xs text-fuchsia-300">
          {message ?? "Sign in failed. Check your details and try again."}
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="font-display text-xs uppercase tracking-wider text-cyan-400/70">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="neon-input"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="font-display text-xs uppercase tracking-wider text-cyan-400/70">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="neon-input"
        />
      </div>
      <button type="submit" disabled={loading} className="neon-btn neon-btn-cyan mt-1 w-full disabled:opacity-50">
        {loading ? "Signing in…" : "Log In"}
      </button>
      <p className="text-center text-xs text-white/40">
        No account?{" "}
        <Link href="/signup" className="neon-text-pink hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  );
}
