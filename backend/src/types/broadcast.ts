export type PlanType = "free" | "pro" | "ultra";
export type TargetKind = "user" | "group" | "channel";

export interface TariffRule {
  maxTargetsPerRun: number;
  cooldownMs: number;
  durationDays: number;
}

export interface UserTariff {
  userId: string;
  plan: PlanType;
  expiresAt: number;
  lastRunAt: number | null;
}

export interface BroadcastTarget {
  id: string;
  kind: TargetKind;
  title?: string;
}


export interface BroadcastJob {
  ownerUserId: string;
  sourcePeer: string;
  targets: BroadcastTarget[];
  sentCount: number;
  limitCount: number;
  status: "pending" | "running" | "completed" | "failed";
}