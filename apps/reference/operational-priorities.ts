import { enrollmentPath, routes } from "./routes.ts";
import { applicant, pilotRegistered, pilotSessionCoverage, siteProjection, type PilotState } from "./state.ts";
import { teachingWork } from "./teaching-state.ts";
import type { Persona } from "./persona.ts";

export type OperationalPriority = {
  id: string;
  title: string;
  description: string;
  href: string;
};

/** Actionable evidence, never a predicted risk score. Only the active workspace's
 * existing records and permitted operational destinations are represented. */
export function operationalPriorities(state: PilotState, persona: Persona): OperationalPriority[] {
  if (persona === "teaching" || persona === "practice") {
    return teachingWork(state, persona).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.category + " · " + item.detail,
      href: "#" + item.path,
    }));
  }
  if (persona !== "registrar" && persona !== "siteHome") return [];
  const items: OperationalPriority[] = [];
  const site = siteProjection(state);
  if (!pilotRegistered(state, applicant.id)) {
    items.push({
      id: "pilot-application",
      title: "Review pilot application",
      description: "An application remains unresolved.",
      href: "#" + enrollmentPath(persona, "applicant"),
    });
  }
  if (state.afterSchoolAdmission === "consented") {
    items.push({
      id: "after-school-application",
      title: "Review after-school application",
      description: "Guardian consent recorded; placement review remains.",
      href: "#" + enrollmentPath(persona, "demo-after-school"),
    });
  }
  if (site.held > 0 || site.available === 0) {
    items.push({
      id: "pilot-capacity",
      title: "Review pilot capacity",
      description: site.available + " available places · " + site.held + " held places",
      href: "#" + enrollmentPath(persona),
    });
  }
  if (persona === "siteHome") {
    const missing = pilotSessionCoverage(state, "m3")?.unrecorded ?? 0;
    if (missing > 0) {
      items.push({
        id: "attendance-coverage",
        title: "Review class attendance coverage",
        description: missing + " enrolled learners without a recorded session outcome. Not inferred absences.",
        href: "#" + routes.classRecord.path,
      });
    }
  }
  return items;
}
