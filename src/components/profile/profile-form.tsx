"use client";

import { useActionState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  updateProfile,
  type ProfileActionState,
} from "@/app/profile/actions";
import { parseNotificationPrefs } from "@/lib/notifications";

type UserProfile = {
  name: string | null;
  phone: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
  paymentPreference: string | null;
  yocoPaymentMethodId: string | null;
  notificationPrefsJson: string | null;
};

const initial: ProfileActionState = {};

export function ProfileForm({ user }: { user: UserProfile }) {
  const router = useRouter();
  const { update } = useSession();
  const [state, formAction, pending] = useActionState(updateProfile, initial);
  const lastSessionSync = useRef<string | null>(null);
  const prefs = parseNotificationPrefs(user.notificationPrefsJson);

  useEffect(() => {
    if (!state.ok) return;
    const key = `${state.name ?? ""}`;
    if (lastSessionSync.current === key) return;
    lastSessionSync.current = key;
    void update({ user: { name: state.name ?? undefined } });
    router.refresh();
  }, [state.ok, state.name, update, router]);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.error && (
        <p className="neon-border-pink rounded-xl px-3 py-2 text-xs text-fuchsia-300">{state.error}</p>
      )}
      {state.ok && (
        <p className="neon-border-cyan rounded-xl px-3 py-2 text-xs text-cyan-300">Profile saved.</p>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-400">Contact</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name" name="name" defaultValue={user.name ?? ""} />
          <Field label="Phone" name="phone" type="tel" defaultValue={user.phone ?? ""} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-400">Address</h2>
        <Field label="Line 1" name="addressLine1" defaultValue={user.addressLine1 ?? ""} />
        <Field label="Line 2" name="addressLine2" defaultValue={user.addressLine2 ?? ""} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="City" name="city" defaultValue={user.city ?? ""} />
          <Field label="Postal code" name="postalCode" defaultValue={user.postalCode ?? ""} />
          <Field label="Country" name="country" defaultValue={user.country ?? "ZA"} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-400">
          Payment Preferences
        </h2>
        <p className="text-xs text-white/50">
          Yoco saves your payment method after your first checkout when enabled.
        </p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="paymentPreference" className="text-xs text-white/60">
            Preference
          </label>
          <select
            id="paymentPreference"
            name="paymentPreference"
            defaultValue={user.paymentPreference ?? "pay_per_order"}
            className="neon-input"
          >
            <option value="pay_per_order">Pay per order</option>
            <option value="yoco_saved">Save card via Yoco (recommended for subscriptions)</option>
          </select>
        </div>
        <Field
          label="Yoco payment method ID"
          name="yocoPaymentMethodId"
          placeholder="Auto-filled after Yoco checkout"
          defaultValue={user.yocoPaymentMethodId ?? ""}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xs font-bold uppercase tracking-wider text-fuchsia-400">
          Notifications
        </h2>
        <p className="text-xs text-white/50">
          Choose how you receive booking confirmations, status updates, and subscription reminders.
        </p>
        <label className="flex items-center gap-2 text-xs text-white/70">
          <input type="checkbox" name="notifyEmail" defaultChecked={prefs.email} className="accent-cyan-400" />
          Email (Postmark)
        </label>
        <label className="flex items-center gap-2 text-xs text-white/70">
          <input type="checkbox" name="notifySms" defaultChecked={prefs.sms} className="accent-cyan-400" />
          SMS (Twilio)
        </label>
        <label className="flex items-center gap-2 text-xs text-white/70">
          <input
            type="checkbox"
            name="notifyWhatsapp"
            defaultChecked={prefs.whatsapp}
            className="accent-fuchsia-400"
          />
          WhatsApp
        </label>
      </section>

      <button type="submit" disabled={pending} className="neon-btn neon-btn-cyan w-fit disabled:opacity-50">
        {pending ? "Saving…" : "Save Profile"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs text-white/60">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="neon-input"
      />
    </div>
  );
}
