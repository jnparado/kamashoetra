import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: "Authentication",
  description: "Sign up, log in, and manage your Kama Shoetra profile.",
};

export default async function AuthPage() {
  const session = await auth();

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        User authentication
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Email and password accounts. Optional social login (Google, Apple) can be added via NextAuth providers when
        you configure OAuth credentials.
      </p>

      <div className="mt-8 flex flex-col gap-3">
        {session?.user ? (
          <>
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
              Signed in as <span className="font-medium">{session.user.email}</span>
            </p>
            <Link
              href="/profile"
              className="rounded-full bg-emerald-700 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              Profile & payment preferences
            </Link>
            <p className="text-xs text-zinc-500">
              Update name, phone, address, and Yoco payment method references for faster checkout.
            </p>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="rounded-full border border-zinc-300 bg-white px-5 py-3 text-center text-sm font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-emerald-700 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              Create an account
            </Link>
          </>
        )}
      </div>

      <section className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Related</h2>
        <ul className="mt-3 list-inside list-disc text-sm text-zinc-600 dark:text-zinc-400">
          <li>
            <Link href="/booking" className="text-emerald-700 hover:underline dark:text-emerald-400">
              Service selection & booking
            </Link>
          </li>
          <li>
            <Link href="/payments" className="text-emerald-700 hover:underline dark:text-emerald-400">
              Yoco payments
            </Link>
          </li>
        </ul>
      </section>

      <p className="mt-10 text-center text-sm text-zinc-500">
        <Link href="/functions" className="hover:text-zinc-800 dark:hover:text-zinc-300">
          ← All features
        </Link>
      </p>
    </div>
  );
}
