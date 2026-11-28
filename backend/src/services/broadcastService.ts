import { TARIFF_RULES } from "../config/tariffs";
import type {
  BroadcastJob,
  BroadcastTarget,
  PlanType,
} from "../types/broadcast";
import { applyTariffSelectionLimit } from "./tariffGuard";

export interface SourceBrowseResult {
  sourcePeer: string;
  plan: PlanType;
  maxSelectable: number;
  items: BroadcastTarget[];
}

export function buildSourceBrowseList(
  plan: PlanType,
  sourcePeer: string,
  fetchedItems: BroadcastTarget[]
): SourceBrowseResult {
  return {
    sourcePeer,
    plan,
    maxSelectable: TARIFF_RULES[plan].maxTargetsPerRun,
    items: fetchedItems,
  };
}

export function createBroadcastJob(
  ownerUserId: string,
  plan: PlanType,
  sourcePeer: string,
  allTargets: BroadcastTarget[]
): BroadcastJob {
  const rule = TARIFF_RULES[plan];
  const selectedTargets = allTargets.slice(0, rule.maxTargetsPerRun);

  return {
    ownerUserId,
    sourcePeer,
    targets: selectedTargets,
    sentCount: 0,
    limitCount: rule.maxTargetsPerRun,
    status: "pending",
  };
}

export function createBroadcastJobFromSelection(
  ownerUserId: string,
  plan: PlanType,
  sourcePeer: string,
  allAvailableTargets: BroadcastTarget[],
  chosenIdsOrUsernames: string[]
): { job: BroadcastJob; wasTrimmed: boolean } {
  const { selected, maxAllowed, wasTrimmed } = applyTariffSelectionLimit(
    plan,
    allAvailableTargets,
    chosenIdsOrUsernames
  );

  const job: BroadcastJob = {
    ownerUserId,
    sourcePeer,
    targets: selected,
    sentCount: 0,
    limitCount: maxAllowed,
    status: "pending",
  };

  return { job, wasTrimmed };
}