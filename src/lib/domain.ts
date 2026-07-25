export const SERVICE_KINDS = [
  "SNEAKER_CLEANING",
  "SIGNATURE_GEAR_CLEANING",
  "GEAR_LAUNDRY",
] as const;
export type ServiceKind = (typeof SERVICE_KINDS)[number];

export const BILLING_MODELS = ["ONE_TIME", "SUBSCRIPTION_MONTHLY"] as const;
export type BillingModel = (typeof BILLING_MODELS)[number];

export const DELIVERY_METHODS = ["PUDO_LOCKER", "STORE_DROP_OFF"] as const;
export type DeliveryMethod = (typeof DELIVERY_METHODS)[number];

export const ORDER_STATUSES = [
  "AWAITING_PAYMENT",
  "PAID",
  "PENDING_PICKUP",
  "IN_CLEANING",
  "READY_FOR_COLLECTION",
  "COMPLETED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const SUBSCRIPTION_STATUSES = ["ACTIVE", "PAUSED", "CANCELLED", "PAST_DUE"] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const ADD_ON_IDS = [
  "waterproofing",
  "deodorization",
  "deep_stain",
  "lace_clean",
] as const;
export type AddOnId = (typeof ADD_ON_IDS)[number];

export const SHOE_TYPES = ["running", "leather", "suede", "canvas", "boots"] as const;
export type ShoeType = (typeof SHOE_TYPES)[number];
