import type { WorkDraft } from "./work-drafts.ts";
import type { LaunchSection } from "./launch-conversation-config.ts";

export type LaunchTurn = { text: string; choices?: string[] };
export const conversationLimit = 120000;

export const followUpQuestions: Record<LaunchSection, readonly string[]> = {
  overview: [
    "What would make this launch a success for your community?",
    "Who should be involved in shaping the launch, and what timing do you have in mind?",
  ],
  community: [
    "Where do the people you want to serve live? Share a ZIP code, neighborhoods or a broader service area.",
    "What needs, interests or barriers to participation should we keep in mind?",
  ],
  website: [
    "Are there websites, logos, colors or photos that capture the look you have in mind? Share as many examples as you like.",
    "What should a visitor discover or be able to do when they arrive at your site?",
  ],
  programs: [
    "Tell me about your first programs. What would learners accomplish, and how long would each experience take?",
    "Do you have curriculum or instructors in mind, or should these remain open decisions?",
  ],
  people: [
    "Tell me about the roles you need: responsibilities, qualifications, availability and whether they are paid or volunteer.",
    "Do you have candidates in mind? What should we prepare for recruitment and onboarding?",
  ],
  spaces: [
    "What rooms or online spaces are available? Share capacity, equipment, locations or plans.",
    "What accessibility, technology or scheduling needs should we account for?",
  ],
  outreach: [
    "Who should hear about the launch first, and what message would resonate with them?",
    "Do you have examples, dates or preferred channels for the announcement?",
  ],
  enrollment: [
    "What should a learner be able to do to join? Tell me about eligibility, fees, sponsorship or support needs.",
    "Which offerings need an application or approval, and which should have simple registration?",
  ],
  scheduling: [
    "What dates, times, locations and instructor availability should we work around?",
    "Tell me about capacity, session length and any conflicts you already know about.",
  ],
  opening: [
    "What should be ready before the first learners arrive, and who should authorize opening?",
    "What remaining decisions or concerns should we capture for review?",
  ],
};

export function restoreLaunchTurns(saved: WorkDraft): LaunchTurn[] {
  if (saved.conversation) {
    try {
      const raw: unknown = JSON.parse(saved.conversation);
      if (Array.isArray(raw)) {
        const turns: LaunchTurn[] = [];
        for (const item of raw) {
          if (!item || typeof item.text !== "string" || item.text.length > 12000) continue;
          const choices = Array.isArray(item.choices)
            ? item.choices.filter((value: unknown): value is string => typeof value === "string").slice(0, 20)
            : undefined;
          if (item.text.trim() || choices !== undefined) turns.push({ text: item.text, choices });
        }
        return turns;
      }
    } catch {
      // A pre-stream draft remains recoverable from its original fields.
    }
  }
  const text = [saved.instructions, saved.notes].filter(Boolean).join("\n\n").slice(0, 12000);
  return text ? [{ text }] : [];
}

export function sentChoices(turns: readonly LaunchTurn[]): string[] {
  return [...turns].reverse().find((turn) => turn.choices !== undefined)?.choices ?? [];
}

export function choicesChanged(selected: readonly string[], committed: readonly string[]): boolean {
  return selected.length !== committed.length || selected.some((value) => !committed.includes(value));
}

export function turnText(turn: LaunchTurn): string {
  const choices =
    turn.choices === undefined
      ? ""
      : turn.choices.length
        ? "My choices: " + turn.choices.join(", ")
        : "I cleared my previous choices.";
  return [choices, turn.text].filter(Boolean).join("\n\n");
}

export function nextLaunchPrompt(section: LaunchSection, turnIndex: number): string {
  return (
    followUpQuestions[section][turnIndex] ?? "What else would you like me to include or refine in the working brief?"
  );
}
