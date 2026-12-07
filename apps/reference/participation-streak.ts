/** An ordered list of scheduled participation opportunities, independent of calendar cadence.
 * Callers own enrollment, date windows, cancellations and attendance authority.
 * A holiday or unscheduled day is not a failed learning opportunity.
 */
export function participationStreak(history: readonly (string | undefined)[] | undefined): number | null {
  if (!history) return null;
  const relevant = history.filter((status) => !["excused", "cancelled", "not-scheduled"].includes(status ?? ""));
  const lastRecorded = relevant.reduce(
    (last, status, index) => (["present", "late", "absent"].includes(status ?? "") ? index : last),
    -1,
  );
  if (lastRecorded < 0) return null;
  let streak = 0;
  for (let index = lastRecorded; index >= 0; index -= 1) {
    if (relevant[index] !== "present" && relevant[index] !== "late") break;
    streak += 1;
  }
  return streak;
}

/** Best demonstrated run within the same ordered history. Unknown records break a run. */
export function bestParticipationStreak(history: readonly (string | undefined)[] | undefined): number | null {
  if (participationStreak(history) === null) return null;
  let current = 0;
  let best = 0;
  for (const status of history ?? []) {
    if (status === "excused" || status === "cancelled" || status === "not-scheduled") continue;
    current = status === "present" || status === "late" ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return best;
}
