"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim() || undefined,
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      error?: string | Record<string, string[]>;
    };

    if (!res.ok) {
      setLoading(false);
      if (typeof data.error === "string") {
        setError(data.error);
      } else if (data.error && typeof data.error === "object") {
        const first = Object.values(data.error).flat()[0];
        setError(first ?? "Could not create account.");
      } else {
        setError("Could not create account.");
      }
      return;
    }

    const signInRes = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
      callbackUrl: "/profile",
    });

    setLoading(false);

    if (signInRes?.error) {
      setError("Account created. Please log in manually.");
      router.push("/login");
      return;
    }
    if (signInRes?.url) {
      window.location.href = signInRes.url;
    } else {
      router.push("/profile");
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {error && (
        <p className="neon-border-pink rounded-xl px-3 py-2 text-xs text-fuchsia-300">{error}</p>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="font-display text-xs uppercase tracking-wider text-cyan-400/70">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="neon-input"
        />
      </div>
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
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="neon-input"
        />
        <p className="text-[10px] text-white/30">At least 8 characters.</p>
      </div>
      <button type="submit" disabled={loading} className="neon-btn neon-btn-pink mt-1 w-full disabled:opacity-50">
        {loading ? "Creating…" : "Create Account"}
      </button>
      <p className="text-center text-xs text-white/40">
        Already have an account?{" "}
        <Link href="/login" className="neon-text-cyan hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
