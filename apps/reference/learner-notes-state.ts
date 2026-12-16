// Private learner notes for demo and Program Classes, per learner workspace and activity. Never shared with staff.
export type LearnerNotes = Record<string, Record<string, string>>;

const maxLength = 4000;

export function learnerNoteKey(offeringId: string, lessonId: string) {
  return offeringId + ":" + lessonId;
}

export function saveLearnerNote(notes: LearnerNotes, owner: string, key: string, note: string): LearnerNotes {
  const value = note.slice(0, maxLength);
  const current = notes[owner] ?? {};
  if ((current[key] ?? "") === value) return notes;
  const next = { ...current };
  if (value.trim()) next[key] = value;
  else delete next[key];
  return { ...notes, [owner]: next };
}

export function restoreLearnerNotes(raw: unknown): LearnerNotes {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const restored: LearnerNotes = {};
  for (const [owner, entries] of Object.entries(raw)) {
    if (
      !/^([a-zA-Z]{1,40}|learner-[1-9]\d*)$/.test(owner) ||
      !entries ||
      typeof entries !== "object" ||
      Array.isArray(entries)
    )
      continue;
    const valid = Object.entries(entries as Record<string, unknown>).filter(
      ([key, value]) =>
        /^[a-z0-9-]{1,80}:[a-z0-9-]{1,120}$/.test(key) && typeof value === "string" && value.trim() !== "",
    );
    if (valid.length)
      restored[owner] = Object.fromEntries(
        valid.slice(0, 500).map(([key, value]) => [key, (value as string).slice(0, maxLength)]),
      );
  }
  return restored;
}
