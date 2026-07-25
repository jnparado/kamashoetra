import type { AddOnId, BillingModel, ServiceKind, ShoeType } from "./domain";

const SERVICE_BASE_CENTS: Record<ServiceKind, number> = {
  SNEAKER_CLEANING: 199_00,
  SIGNATURE_GEAR_CLEANING: 249_00,
  GEAR_LAUNDRY: 179_00,
};

const SHOE_TYPE_SURCHARGE_CENTS: Partial<Record<ShoeType, number>> = {
  suede: 35_00,
  leather: 20_00,
  boots: 25_00,
};

const ADD_ON_CENTS: Record<AddOnId, number> = {
  waterproofing: 45_00,
  deodorization: 35_00,
  deep_stain: 55_00,
  lace_clean: 20_00,
};

/** Approximate monthly plan (subscription) — discounted base + estimated delivery allowance */
const SUBSCRIPTION_MONTHLY_CENTS = 349_00;

export type PriceBreakdown = {
  serviceKind: ServiceKind;
  billingModel: BillingModel;
  basePriceCents: number;
  shoeSurchargeCents: number;
  addOnsPriceCents: number;
  subscriptionDiscountCents: number;
  totalCents: number;
};

/** 15% off one-time orders for active subscribers */
const SUBSCRIBER_DISCOUNT_PERCENT = 15;

export function computePrice(input: {
  serviceKind: ServiceKind;
  billingModel: BillingModel;
  shoeType?: ShoeType | null;
  addOns: AddOnId[];
  hasActiveSubscription?: boolean;
}): PriceBreakdown {
  const { serviceKind, billingModel, shoeType, addOns, hasActiveSubscription } = input;

  if (billingModel === "SUBSCRIPTION_MONTHLY") {
    return {
      serviceKind,
      billingModel,
      basePriceCents: SUBSCRIPTION_MONTHLY_CENTS,
      shoeSurchargeCents: 0,
      addOnsPriceCents: 0,
      subscriptionDiscountCents: 0,
      totalCents: SUBSCRIPTION_MONTHLY_CENTS,
    };
  }

  const base = SERVICE_BASE_CENTS[serviceKind];
  const shoeSurchargeCents = shoeType ? SHOE_TYPE_SURCHARGE_CENTS[shoeType] ?? 0 : 0;
  const addOnsPriceCents = addOns.reduce((sum, id) => sum + ADD_ON_CENTS[id], 0);
  const subtotal = base + shoeSurchargeCents + addOnsPriceCents;
  const subscriptionDiscountCents = hasActiveSubscription
    ? Math.round(subtotal * (SUBSCRIBER_DISCOUNT_PERCENT / 100))
    : 0;
  const totalCents = subtotal - subscriptionDiscountCents;

  return {
    serviceKind,
    billingModel,
    basePriceCents: base + shoeSurchargeCents,
    shoeSurchargeCents,
    addOnsPriceCents,
    subscriptionDiscountCents,
    totalCents,
  };
}

export function formatZAR(cents: number): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
  }).format(cents / 100);
}

export { ADD_ON_CENTS, SERVICE_BASE_CENTS, SUBSCRIPTION_MONTHLY_CENTS };
