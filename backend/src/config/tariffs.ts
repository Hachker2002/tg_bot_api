import type { PlanType, TariffRule } from "../types/broadcast";

const MS = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
} as const;

export const TARIFF_RULES: Readonly<Record<PlanType, Readonly<TariffRule>>> = Object.freeze({
  free: Object.freeze({
    plan: "free", // Tarif nomi: Bepul (Free)
    maxTargetsPerRun: 1, // Bir urinishda maksimal manzillar soni: 1 ta
    maxImages: 1, // Bir e'longa maksimal rasmlar soni: 1 ta
    cooldownMs: 2 * MS.HOUR, // Yuborishlar orasidagi kutish vaqti: 2 soat
    durationDays: 3, // Tarifning amal qilish muddati: 3 kun
  }),
  pro: Object.freeze({
    plan: "pro", // Tarif nomi: Pro
    maxTargetsPerRun: 10, // Bir urinishda maksimal manzillar soni: 10 ta
    maxImages: 5, // Bir e'longa maksimal rasmlar soni: 5 ta
    cooldownMs: 1 * MS.HOUR, // Yuborishlar orasidagi kutish vaqti: 1 soat
    durationDays: 30, // Tarifning amal qilish muddati: 30 kun
  }),
  ultra: Object.freeze({
    plan: "ultra", // Tarif nomi: Ultra
    maxTargetsPerRun: 25, // Bir urinishda maksimal manzillar soni: 25 ta
    maxImages: 25, // Bir e'longa maksimal rasmlar soni: 25 ta
    cooldownMs: 1 * MS.MINUTE, // Yuborishlar orasidagi kutish vaqti: 1 daqiqa
    durationDays: 30, // Tarifning amal qilish muddati: 30 kun
  }),
});

export function getTariffRule(plan?: string | null): Readonly<TariffRule> {
  if (plan === "pro" || plan === "ultra" || plan === "free") {
    return TARIFF_RULES[plan];
  }
  return TARIFF_RULES.free;
}

export function getPlanExpiresAt(plan: PlanType, startedAt: Date = new Date()): Date {
  const rule = getTariffRule(plan);
  return new Date(startedAt.getTime() + rule.durationDays * MS.DAY);
}

export function isPlanExpired(expiresAt?: Date | string | null, now: Date = new Date()): boolean {
  if (!expiresAt) return false;
  const expDate = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);
  if (Number.isNaN(expDate.getTime())) return false;
  return expDate.getTime() <= now.getTime();
}