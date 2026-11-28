import type { PlanType, TariffRule } from "../types/broadcast";

export const TARIFF_RULES: Record<PlanType, TariffRule> = {
  free: {
    plan: "free",
    maxTargetsPerRun: 1,
    cooldownMs: 2 * 60 * 60 * 1000, // 2 soat
    durationDays: 7,
  },
  pro: {
    plan: "pro",
    maxTargetsPerRun: 10,
    cooldownMs: 60 * 60 * 1000, // 1 soat
    durationDays: 30,
  },
  ultra: {
    plan: "ultra",
    maxTargetsPerRun: 25,
    cooldownMs: 60 * 1000, // 1 minut (istalgan vaqtda)
    durationDays: 30,
  },
};