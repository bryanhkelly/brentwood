import { describe, expect, it } from "vitest";
import { launchSection, launchSections } from "../../apps/reference/launch-conversation-config";
import {
  choicesChanged,
  restoreLaunchTurns,
  sentChoices,
  turnText,
} from "../../apps/reference/launch-conversation-state";
import { restoreWorkDrafts, writeWorkDraft } from "../../apps/reference/work-drafts";

describe("conversational launch drafts", () => {
  it("has distinct hiring, enrollment and opening contexts", () => {
    expect(launchSections.map((item) => item.id)).toContain("people");
    expect(launchSections.map((item) => item.id)).toContain("enrollment");
    expect(launchSection("invalid")).toBe("overview");
  });
  it("restores independent structured drafts without overwriting another context", () => {
    const people = "siteHome:conversation:people";
    const enrollment = "siteHome:conversation:enrollment";
    const first = writeWorkDraft({}, people, { profile: "Instructors", notes: "Availability" });
    const next = writeWorkDraft(first, enrollment, { body: "Open community registration" });
    expect(restoreWorkDrafts(next)).toEqual(next);
    expect(next[people]?.notes).toBe("Availability");
    expect(next[enrollment]?.body).toBe("Open community registration");
  });
});

describe("launch conversation history", () => {
  it("preserves individual answers and chip selections across reload", () => {
    const key = "siteHome:conversation:community";
    const turns = [{ text: "Initial vision", choices: ["Adults"] }, { text: "South Hayward" }];
    const saved = writeWorkDraft({}, key, { conversation: JSON.stringify(turns) });
    const restored = restoreLaunchTurns(restoreWorkDrafts(saved)[key]!);
    expect(restored).toEqual(turns);
    expect(sentChoices(restored)).toEqual(["Adults"]);
    expect(choicesChanged(["Adults"], sentChoices(restored))).toBe(false);
    expect(choicesChanged([], sentChoices(restored))).toBe(true);
    expect(turnText({ text: "", choices: [] })).toBe("I cleared my previous choices.");
  });
  it("preserves pre-stream notes", () => {
    expect(restoreLaunchTurns({ instructions: "Vision", notes: "Details" })).toEqual([{ text: "Vision\n\nDetails" }]);
  });
});

describe("draft restoration boundary", () => {
  it("rejects non-string fields and preserves a valid conversation beyond the ordinary field limit", () => {
    const key = "siteHome:conversation:community";
    const conversation = JSON.stringify([{ text: "a".repeat(7000) }, { text: "b".repeat(7000) }]);
    expect(
      restoreWorkDrafts({
        [key]: { conversation, body: "draft", notes: 42, profile: null },
        "siteHome:program-create:community": { conversation, title: "Program" },
      }),
    ).toEqual({
      [key]: { conversation, body: "draft" },
      "siteHome:program-create:community": { title: "Program" },
    });
  });
});
