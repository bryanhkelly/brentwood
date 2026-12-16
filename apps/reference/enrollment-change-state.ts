// Fictional personal enrollment changes. Withdrawal and transfer end the active placement and keep its history.
import type { DemoOffering, EcosystemState } from "./ecosystem-state.ts";

export type PersonalEnrollmentChange = {
  offeringId: string;
  kind: "withdrawn" | "transferred";
  /** Destination Class for a transfer. */
  toOfferingId?: string;
  /** Activities completed before the change; preserved, never copied to the destination. */
  completed: string[];
};

export type PersonalEnrollmentHistory = Record<string, PersonalEnrollmentChange[]>;

type Change = { placements: EcosystemState; history: PersonalEnrollmentChange[] };

/** Direct-registration Classes a learner may transfer into from `offeringId`. */
export function transferDestinations(
  placements: EcosystemState,
  offeringId: string,
  offerings: readonly DemoOffering[],
): DemoOffering[] {
  return offerings.filter(
    (offering) =>
      offering.id !== offeringId &&
      offering.admission === "direct" &&
      offering.registrationOpen !== false &&
      !Object.hasOwn(placements, offering.id),
  );
}

export function withdrawPersonalEnrollment(
  placements: EcosystemState,
  history: PersonalEnrollmentChange[],
  offeringId: string,
): Change {
  if (!Object.hasOwn(placements, offeringId)) return { placements, history };
  const { [offeringId]: completed, ...remaining } = placements;
  return {
    placements: remaining,
    history: [...history, { offeringId, kind: "withdrawn", completed: [...(completed ?? [])] }],
  };
}

export function transferPersonalEnrollment(
  placements: EcosystemState,
  history: PersonalEnrollmentChange[],
  offeringId: string,
  toOfferingId: string,
  offerings: readonly DemoOffering[],
): Change {
  if (
    !Object.hasOwn(placements, offeringId) ||
    !transferDestinations(placements, offeringId, offerings).some((offering) => offering.id === toOfferingId)
  )
    return { placements, history };
  const { [offeringId]: completed, ...remaining } = placements;
  return {
    placements: { ...remaining, [toOfferingId]: [] },
    history: [...history, { offeringId, kind: "transferred", toOfferingId, completed: [...(completed ?? [])] }],
  };
}

export function restorePersonalEnrollmentHistory(
  raw: unknown,
  offerings: readonly DemoOffering[],
): PersonalEnrollmentHistory {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const known = new Map(offerings.map((offering) => [offering.id, offering]));
  const restored: PersonalEnrollmentHistory = {};
  for (const [owner, entries] of Object.entries(raw)) {
    if (!/^([a-zA-Z]{1,40}|learner-[1-9]\d*)$/.test(owner) || !Array.isArray(entries)) continue;
    const valid = entries.slice(0, 100).flatMap((entry): PersonalEnrollmentChange[] => {
      if (!entry || typeof entry !== "object") return [];
      const value = entry as Partial<PersonalEnrollmentChange>;
      const offering = known.get(String(value.offeringId));
      if (!offering || (value.kind !== "withdrawn" && value.kind !== "transferred")) return [];
      if (value.kind === "transferred" && !known.has(String(value.toOfferingId))) return [];
      const completed = Array.isArray(value.completed)
        ? offering.lessons.filter((lesson) => value.completed!.includes(lesson))
        : [];
      return [
        {
          offeringId: offering.id,
          kind: value.kind,
          ...(value.kind === "transferred" ? { toOfferingId: String(value.toOfferingId) } : {}),
          completed,
        },
      ];
    });
    if (valid.length) restored[owner] = valid;
  }
  return restored;
}
