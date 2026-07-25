"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { AddOnId, BillingModel, ServiceKind, ShoeType } from "@/lib/domain";
import { ADD_ON_IDS, SHOE_TYPES } from "@/lib/domain";
import { ADD_ON_CENTS, computePrice, formatZAR } from "@/lib/pricing";
import { createOrder } from "@/app/book/actions";
import { FLAGSHIP_DROP_OFF } from "@/lib/constants";
import { NeonSneaker } from "@/components/ui/neon-sneaker";
import Link from "next/link";

const SERVICE_LABELS: Record<ServiceKind, string> = {
  SNEAKER_CLEANING: "Sneaker Cleaning",
  SIGNATURE_GEAR_CLEANING: "Signature Gear",
  GEAR_LAUNDRY: "Gear Laundry",
};

const ADD_ON_LABELS: Record<AddOnId, string> = {
  waterproofing: "Waterproofing",
  deodorization: "Deodorization",
  deep_stain: "Deep Stain Treatment",
  lace_clean: "Lace Clean & Replace",
};

const SHOE_LABELS: Record<ShoeType, string> = {
  running: "Running / Trainers",
  leather: "Leather",
  suede: "Suede",
  canvas: "Canvas",
  boots: "Boots",
};

const STEP_LABELS = ["Service", "Customize", "Drop-Off", "Confirm"];

type PudoLocker = {
  id: string;
  name: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
};

function isServiceKind(v: string | undefined): v is ServiceKind {
  return v === "SNEAKER_CLEANING" || v === "SIGNATURE_GEAR_CLEANING" || v === "GEAR_LAUNDRY";
}

function isBillingModel(v: string | undefined): v is BillingModel {
  return v === "ONE_TIME" || v === "SUBSCRIPTION_MONTHLY";
}

function NeonStars() {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="neon-star text-xs">
          ★
        </span>
      ))}
    </span>
  );
}

export function BookingWizard({
  initialService,
  initialBilling,
}: {
  initialService?: string;
  initialBilling?: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [serviceKind, setServiceKind] = useState<ServiceKind>(
    isServiceKind(initialService) ? initialService : "SNEAKER_CLEANING",
  );
  const [billingModel, setBillingModel] = useState<BillingModel>(
    isBillingModel(initialBilling) ? initialBilling : "ONE_TIME",
  );
  const [shoeType, setShoeType] = useState<ShoeType | "">("running");
  const [addOns, setAddOns] = useState<AddOnId[]>([]);
  const [delivery, setDelivery] = useState<"PUDO_LOCKER" | "STORE_DROP_OFF">("PUDO_LOCKER");
  const [lockers, setLockers] = useState<PudoLocker[]>([]);
  const [lockersLoading, setLockersLoading] = useState(false);
  const [selectedLockerId, setSelectedLockerId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (delivery !== "PUDO_LOCKER") return;
    let cancelled = false;
    setLockersLoading(true);
    fetch("/api/pudo/lockers")
      .then((r) => r.json())
      .then((data: { lockers?: PudoLocker[] }) => {
        if (cancelled || !data.lockers?.length) return;
        setLockers(data.lockers);
        setSelectedLockerId((prev) => prev ?? data.lockers![0].id);
      })
      .finally(() => {
        if (!cancelled) setLockersLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [delivery]);

  const selectedLocker = lockers.find((l) => l.id === selectedLockerId) ?? null;

  const price = useMemo(
    () =>
      computePrice({
        serviceKind,
        billingModel,
        shoeType: billingModel === "SUBSCRIPTION_MONTHLY" ? null : shoeType || null,
        addOns: billingModel === "SUBSCRIPTION_MONTHLY" ? [] : addOns,
      }),
    [serviceKind, billingModel, shoeType, addOns],
  );

  function toggleAddOn(id: AddOnId) {
    setAddOns((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleConfirm() {
    setSubmitError(null);
    setPending(true);
    const locker =
      delivery === "PUDO_LOCKER" ? lockers.find((l) => l.id === selectedLockerId) : null;
    if (delivery === "PUDO_LOCKER" && lockers.length === 0) {
      setSubmitError("No lockers available. Try store drop-off.");
      setPending(false);
      return;
    }
    if (delivery === "PUDO_LOCKER" && !locker) {
      setSubmitError("Select a locker.");
      setPending(false);
      return;
    }

    const res = await createOrder({
      serviceKind,
      billingModel,
      shoeType: billingModel === "SUBSCRIPTION_MONTHLY" ? null : shoeType || null,
      addOns: billingModel === "SUBSCRIPTION_MONTHLY" ? [] : addOns,
      deliveryMethod: delivery,
      pudoLockerId: locker?.id ?? null,
      pudoLockerName: locker?.name ?? null,
      pudoLockerAddress: locker ? `${locker.address}, ${locker.city}` : null,
      pudoLat: locker?.lat ?? null,
      pudoLng: locker?.lng ?? null,
    });

    setPending(false);
    if (!res.ok) {
      setSubmitError(res.error);
      return;
    }
    router.push(`/checkout/${res.orderId}`);
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8 text-center">
        <NeonSneaker className="mx-auto h-16 w-24 animate-float-sneaker" glow="mixed" />
        <h1 className="font-display neon-text-cyan mt-4 text-lg font-black uppercase tracking-[0.2em]">
          Shoe Cleaning Booking
        </h1>
        <div className="neon-divider mx-auto mt-3 max-w-xs" />
        <ol className="mt-5 flex flex-wrap justify-center gap-2">
          {STEP_LABELS.map((label, i) => (
            <li
              key={label}
              className={`neon-step ${step === i + 1 ? "neon-step-active" : ""}`}
            >
              {i + 1}. {label}
            </li>
          ))}
        </ol>
      </div>

      <div className="neon-phone-frame">
        <div className="neon-phone-inner p-6">
          {/* Step 1: Service */}
          {step === 1 && (
            <div className="flex flex-col gap-5">
              <h2 className="font-display neon-text-pink text-xs font-bold uppercase tracking-widest">
                Select Service
              </h2>

              <div className="flex flex-col gap-2">
                {(Object.keys(SERVICE_LABELS) as ServiceKind[]).map((k, i) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setServiceKind(k)}
                    className={`neon-addon-row text-left ${serviceKind === k ? "selected" : ""}`}
                  >
                    <span className={`neon-toggle ${serviceKind === k ? "on" : ""}`}>
                      {serviceKind === k && (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      )}
                    </span>
                    <div className="flex-1">
                      <p className="font-display text-xs font-bold uppercase tracking-wider text-cyan-400">
                        {SERVICE_LABELS[k]}
                      </p>
                      <NeonStars />
                    </div>
                    <span className="neon-text-pink text-sm font-bold">
                      {formatZAR(
                        k === "SNEAKER_CLEANING"
                          ? 19900
                          : k === "SIGNATURE_GEAR_CLEANING"
                            ? 24900
                            : 17900,
                      )}
                    </span>
                  </button>
                ))}
              </div>

              <h2 className="font-display neon-text-cyan text-xs font-bold uppercase tracking-widest">
                Billing
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setBillingModel("ONE_TIME")}
                  className={`neon-btn text-xs ${billingModel === "ONE_TIME" ? "neon-btn-cyan" : "neon-btn-ghost"}`}
                >
                  One-Time
                </button>
                <button
                  type="button"
                  onClick={() => setBillingModel("SUBSCRIPTION_MONTHLY")}
                  className={`neon-btn text-xs ${billingModel === "SUBSCRIPTION_MONTHLY" ? "neon-btn-pink" : "neon-btn-ghost"}`}
                >
                  Subscription
                </button>
              </div>

              <button type="button" onClick={() => setStep(2)} className="neon-btn neon-btn-pink mt-2 w-full">
                Next →
              </button>
            </div>
          )}

          {/* Step 2: Customize */}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              {billingModel === "SUBSCRIPTION_MONTHLY" ? (
                <p className="text-xs text-white/50">
                  Subscription covers your monthly plan. Continue to choose drop-off method.
                </p>
              ) : (
                <>
                  <h2 className="font-display neon-text-cyan text-xs font-bold uppercase tracking-widest">
                    Shoe Type
                  </h2>
                  <select
                    value={shoeType}
                    onChange={(e) => setShoeType(e.target.value as ShoeType)}
                    className="neon-input"
                  >
                    {SHOE_TYPES.map((s) => (
                      <option key={s} value={s}>
                        {SHOE_LABELS[s]}
                      </option>
                    ))}
                  </select>

                  <h2 className="font-display neon-text-pink text-xs font-bold uppercase tracking-widest">
                    Add-Ons
                  </h2>
                  <ul className="flex flex-col gap-2">
                    {ADD_ON_IDS.map((id) => (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => toggleAddOn(id)}
                          className={`neon-addon-row w-full text-left ${addOns.includes(id) ? "selected" : ""}`}
                        >
                          <span className={`neon-toggle ${addOns.includes(id) ? "on" : ""}`}>
                            {addOns.includes(id) && (
                              <span className="h-2 w-2 rounded-full bg-white" />
                            )}
                          </span>
                          <span className="flex-1 text-xs text-cyan-400">{ADD_ON_LABELS[id]}</span>
                          <span className="neon-text-pink text-xs font-bold">
                            {formatZAR(ADD_ON_CENTS[id])}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setStep(1)} className="neon-btn neon-btn-ghost text-xs">
                  ← Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="neon-btn neon-btn-cyan text-xs">
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Drop-off */}
          {step === 3 && (
            <div className="flex flex-col gap-5">
              <h2 className="font-display neon-text-cyan text-xs font-bold uppercase tracking-widest">
                Drop-Off Method
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDelivery("PUDO_LOCKER")}
                  className={`neon-btn text-xs ${delivery === "PUDO_LOCKER" ? "neon-btn-cyan" : "neon-btn-ghost"}`}
                >
                  Pudo Locker
                </button>
                <button
                  type="button"
                  onClick={() => setDelivery("STORE_DROP_OFF")}
                  className={`neon-btn text-xs ${delivery === "STORE_DROP_OFF" ? "neon-btn-pink" : "neon-btn-ghost"}`}
                >
                  Direct Drop-Off
                </button>
              </div>

              {delivery === "STORE_DROP_OFF" && (
                <p className="neon-border-cyan rounded-xl p-3 text-xs text-white/60">
                  {FLAGSHIP_DROP_OFF}
                </p>
              )}

              {delivery === "PUDO_LOCKER" && (
                <div className="flex flex-col gap-3">
                  {lockersLoading ? (
                    <p className="text-xs text-white/40">Loading lockers…</p>
                  ) : (
                    <select
                      value={selectedLockerId ?? ""}
                      onChange={(e) => setSelectedLockerId(e.target.value || null)}
                      className="neon-input"
                    >
                      {lockers.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} — {l.city}
                        </option>
                      ))}
                    </select>
                  )}
                  {selectedLocker && (
                    <>
                      <p className="text-xs text-white/40">{selectedLocker.address}</p>
                      <div className="neon-border-cyan overflow-hidden rounded-xl">
                        <iframe
                          title="Locker map"
                          className="h-40 w-full border-0 opacity-80"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          src={`https://www.google.com/maps?q=${selectedLocker.lat},${selectedLocker.lng}&z=14&output=embed`}
                        />
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setStep(2)} className="neon-btn neon-btn-ghost text-xs">
                  ← Back
                </button>
                <button type="button" onClick={() => setStep(4)} className="neon-btn neon-btn-pink text-xs">
                  Review →
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Confirm */}
          {step === 4 && (
            <div className="flex flex-col gap-5">
              <h2 className="font-display neon-text-pink text-xs font-bold uppercase tracking-widest">
                Order Summary
              </h2>

              <dl className="flex flex-col gap-2 text-xs">
                {[
                  ["Service", SERVICE_LABELS[serviceKind]],
                  ["Billing", billingModel === "ONE_TIME" ? "One-Time" : "Subscription"],
                  ...(billingModel === "ONE_TIME"
                    ? [
                        ["Item Type", shoeType ? SHOE_LABELS[shoeType as ShoeType] : "—"],
                        [
                          "Add-Ons",
                          addOns.length ? addOns.map((a) => ADD_ON_LABELS[a]).join(", ") : "None",
                        ],
                      ]
                    : []),
                  [
                    "Delivery",
                    delivery === "PUDO_LOCKER"
                      ? selectedLocker
                        ? `Pudo — ${selectedLocker.name}`
                        : "Pudo locker"
                      : "Store drop-off",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 border-b border-cyan-500/10 pb-2"
                  >
                    <dt className="font-display uppercase tracking-wider text-white/40">{label}</dt>
                    <dd className="text-cyan-400">{value}</dd>
                  </div>
                ))}
                <div className="flex justify-between pt-2">
                  <dt className="font-display text-sm font-bold uppercase tracking-wider text-fuchsia-400">
                    Total
                  </dt>
                  <dd className="neon-text-pink text-lg font-black">{formatZAR(price.totalCents)}</dd>
                </div>
              </dl>

              {submitError && (
                <p className="neon-border-pink rounded-xl p-3 text-xs text-fuchsia-300">
                  {submitError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setStep(3)} className="neon-btn neon-btn-ghost text-xs">
                  ← Back
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void handleConfirm()}
                  className="neon-btn neon-btn-pink text-xs disabled:opacity-50"
                >
                  {pending ? "Creating…" : "Confirm Booking"}
                </button>
              </div>

              <p className="text-center text-[10px] text-white/30">
                Payment via Yoco on the next screen
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="mt-6 text-center">
        <Link href="/services" className="text-xs text-white/30 hover:text-cyan-400">
          ← Services overview
        </Link>
      </p>
    </div>
  );
}
