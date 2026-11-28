import { TARIFF_RULES } from "../config/tariffs";
import type { BroadcastTarget, PlanType } from "../types/broadcast";

export interface SelectionResult {
  selected: BroadcastTarget[];
  maxAllowed: number;
  wasTrimmed: boolean;
}

export function applyTariffSelectionLimit(
  plan: PlanType,
  allAvailableTargets: BroadcastTarget[],
  chosenIdsOrUsernames: string[]
): SelectionResult {
  const maxAllowed = TARIFF_RULES[plan].maxTargetsPerRun;

  const matched = allAvailableTargets.filter((target) =>
    chosenIdsOrUsernames.includes(target.id)
  );

  const selected = matched.slice(0, maxAllowed);

  return {
    selected,
    maxAllowed,
    wasTrimmed: matched.length > maxAllowed,
  };
}