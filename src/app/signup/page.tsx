import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/auth/signup-form";
import { NeonSneaker } from "@/components/ui/neon-sneaker";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create an account for sneaker cleaning, gear laundry, and Pudo deliveries.",
};

export default function SignupPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-16">
      <NeonSneaker className="mb-6 h-20 w-28 animate-float-sneaker" glow="pink" />
      <h1 className="font-display neon-text-pink text-xl font-black uppercase tracking-widest">
        Create Account
      </h1>
      <div className="neon-divider mx-auto mt-3 max-w-xs" />
      <p className="mt-4 text-xs text-white/40">
        Join Kama Shoetra for professional cleaning and Pudo delivery.
      </p>

      <div className="neon-phone-frame mt-8 w-full max-w-md">
        <div className="neon-phone-inner p-6">
          <SignupForm />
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
