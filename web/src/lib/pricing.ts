import crypto from "node:crypto";
import { catalog, tiers, type ServicePricingItem } from "@/components/services-pricing/catalog.mjs";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // unambiguous characters

export function generateReference(kind: "enquiry" | "booking"): string {
  const bytes = crypto.randomBytes(8);
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return kind === "booking" ? `VMK-BKG-${code}` : `VMK-ENQ-${code}`;
}

export function formatInr(amount: number): string {
  return "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount);
}

export interface ServerEstimateItem {
  label: string;
  amount: number;
}

export interface ServerBookingCalculation {
  service: ServicePricingItem;
  tierIndex: number; // -1 for custom, 0..2 for Launch/Growth/Signature
  tierLabel: string;
  scopeSummary: string;
  billingPeriod: "monthly" | "one-time";
  isCustom: boolean;
  quantity: number;
  baseAmount: number | null;
  unitsAmount: number;
  extraItems: ServerEstimateItem[];
  extrasTotal: number;
  estimatedTotal: number | null;
  alsoInclude: string[];
}

export function calculateServerBooking(input: {
  serviceId: string;
  tierIndex: number;
  quantity?: number;
  extraIndices?: number[];
  alsoIncludeIds?: string[];
}): ServerBookingCalculation {
  const service = catalog.find((c) => c.id === input.serviceId);
  if (!service) {
    throw new Error("Unknown service selected.");
  }

  const tierIndex = Number(input.tierIndex);
  if (!Number.isInteger(tierIndex) || tierIndex < -1 || tierIndex > 2) {
    throw new Error("Invalid package tier.");
  }

  const alsoInclude = Array.isArray(input.alsoIncludeIds)
    ? [...new Set(input.alsoIncludeIds)]
        .map((id) => catalog.find((c) => c.id === id && c.id !== service.id)?.label)
        .filter((v): v is string => Boolean(v))
    : [];

  if (tierIndex === -1) {
    return {
      service,
      tierIndex: -1,
      tierLabel: "Custom quote",
      scopeSummary: "Tailored scope — quoted after review",
      billingPeriod: service.monthly ? "monthly" : "one-time",
      isCustom: true,
      quantity: 0,
      baseAmount: null,
      unitsAmount: 0,
      extraItems: [],
      extrasTotal: 0,
      estimatedTotal: null,
      alsoInclude,
    };
  }

  const plan = service.plans[tierIndex];
  const baseAmount = Number(plan[0]);
  const quantity = Number(input.quantity ?? 0);
  if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > service.unit[2]) {
    throw new Error(`Additional quantity must be a whole number between 0 and ${service.unit[2]}.`);
  }

  const uniqueExtraIndices = [...new Set(input.extraIndices ?? [])];
  const extraItems: ServerEstimateItem[] = uniqueExtraIndices.map((idx) => {
    if (!Number.isInteger(idx) || !service.extras[idx]) {
      throw new Error("Unknown optional extra selected.");
    }
    return { label: service.extras[idx][0], amount: service.extras[idx][1] };
  });

  const unitsAmount = quantity * service.unit[1];
  const extrasTotal = extraItems.reduce((sum, item) => sum + item.amount, 0);
  const estimatedTotal = baseAmount + unitsAmount + extrasTotal;

  return {
    service,
    tierIndex,
    tierLabel: tiers[tierIndex],
    scopeSummary: String(plan[1]),
    billingPeriod: service.monthly ? "monthly" : "one-time",
    isCustom: false,
    quantity,
    baseAmount,
    unitsAmount,
    extraItems,
    extrasTotal,
    estimatedTotal,
    alsoInclude,
  };
}
