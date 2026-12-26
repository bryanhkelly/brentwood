import { describe, expect, it } from "vitest";
import { personas } from "../../apps/reference/persona";
import { primaryNavigation } from "../../apps/reference/primary-navigation";
import { homeFor } from "../../apps/reference/persona";
import { initialState } from "../../apps/reference/state";
import { projectWorkspaceNavigation } from "../../apps/reference/workspace-navigation";

const repeated = (entries: readonly { label: string; icon: string; path: string }[]) => {
  const owners = new Map<string, string>();
  const conflicts: string[] = [];
  for (const entry of entries) {
    const owner = owners.get(entry.icon);
    if (owner && owner !== entry.label) conflicts.push(`${entry.icon}: ${owner} / ${entry.label}`);
    owners.set(entry.icon, entry.label);
  }
  return conflicts;
};

describe("navigation icons", () => {
  it.each(personas)("%s primary navigation gives each destination its own icon", (persona) => {
    const entries = primaryNavigation(persona);
    expect(new Set(entries.map((entry) => entry.icon)).size).toBe(entries.length);
    expect(entries[0]).toMatchObject({ label: "Home", icon: "home" });
  });

  it.each(personas)("%s destinations do not share icons", (persona) => {
    const { destinations } = projectWorkspaceNavigation({
      state: initialState(),
      activeRole: persona,
      actingInstructor: null,
      actingLeader: false,
      actingRegistrar: false,
      actingOrganization: "community",
      path: homeFor(persona),
    });
    expect(repeated(destinations)).toEqual([]);
  });
});
