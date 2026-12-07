/** Only public-safe display values are persisted in this fictional scenario. */
export type ClassroomProjection = {
  join: { code: string; expiresLabel: string } | null;
  prompt: { text: string; choices?: string[] } | null;
};

export const initialClassroom: ClassroomProjection = {
  join: { code: "DEMO-ABCDE", expiresLabel: "10:30 AM" },
  prompt: null,
};

export function restoreClassroom(value: unknown): ClassroomProjection {
  if (!value || typeof value !== "object") return initialClassroom;
  const record = value as Record<string, unknown>;
  const rawJoin = record.join;
  const rawPrompt = record.prompt;
  let join: ClassroomProjection["join"] = null;
  let prompt: ClassroomProjection["prompt"] = null;
  if (rawJoin && typeof rawJoin === "object") {
    const item = rawJoin as Record<string, unknown>;
    if (
      typeof item.code === "string" &&
      /^DEMO-[A-Z]{5}$/.test(item.code) &&
      typeof item.expiresLabel === "string" &&
      item.expiresLabel.length <= 32
    ) {
      join = { code: item.code, expiresLabel: item.expiresLabel };
    }
  }
  if (rawPrompt && typeof rawPrompt === "object") {
    const item = rawPrompt as Record<string, unknown>;
    if (typeof item.text === "string" && item.text.trim() && item.text.length <= 1000) {
      const choices = Array.isArray(item.choices)
        ? item.choices.filter((choice): choice is string => typeof choice === "string").slice(0, 12)
        : undefined;
      prompt = { text: item.text, ...(choices ? { choices: choices.map((choice) => choice.slice(0, 200)) } : {}) };
    }
  }
  return { join, prompt };
}
