import { describe, expect, it } from "vitest";
import { launchSection, launchSections } from "../../apps/reference/launch-conversation-config";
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
