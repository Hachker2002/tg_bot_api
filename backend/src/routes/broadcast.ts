import { createBroadcastJob } from "../services/broadcastService";
import type { BroadcastTarget, UserTariff } from "../types/broadcast";

export async function handleStartBroadcast(
  tariff: UserTariff,
  sourcePeer: string,
  memberIds: string[]
) {
  const allTargets: BroadcastTarget[] = memberIds.map((id) => ({
    id,
    kind: "user",
  }));

  const job = createBroadcastJob(
    tariff.userId,
    tariff.plan,
    sourcePeer,
    allTargets
  );

  // Shu yerda job.targets bo'yicha navbat bilan xabar yuborish boshlanadi
  // va har bir yuborilgan xabardan keyin job.sentCount oshiriladi
  return job;
}