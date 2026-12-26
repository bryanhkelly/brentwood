import type {
  ProgramAdmissionDraft,
  ProgramAudienceDraft,
  ProgramCalendarDraft,
  ProgramOutcomesDraft,
  ProgramStartDraft,
} from "@becomuna/brentwood";
import { restoreProgramPlan, nextProgramId, type ProgramPlan, type ProgramProfile } from "./program-plan-state.ts";

export type StudioPlanInput = {
  start: ProgramStartDraft;
  audience: ProgramAudienceDraft;
  outcomes: ProgramOutcomesDraft;
  calendar: ProgramCalendarDraft;
  admission: ProgramAdmissionDraft;
};

/** Only map profiles whose admission and outcome semantics are actually represented by the reference lifecycle.
 * Never silently reinterpret a sponsored, invitation-only, mixed-age or otherwise unsupported program. */
export function prepareStudioPlan(
  input: StudioPlanInput,
  organizations: readonly { id: string }[],
  existing: readonly ProgramPlan[],
): { plan: ProgramPlan } | { reason: string } {
  if (organizations.length !== 1) {
    return { reason: "Create a program from Programs to choose the organization that owns it." };
  }
  const { start, audience, outcomes, calendar, admission } = input;
  if (audience.audience !== "adults") {
    return { reason: "This shared planning record cannot preserve the Studio's minor or mixed-age admission rules." };
  }
  let profile: ProgramProfile | undefined;
  if (admission.admission === "application" && outcomes.isCredit === true) profile = "academic";
  else if (admission.admission === "application" && outcomes.isCredit === false && outcomes.isCertificate === true)
    profile = "certificate";
  else if (admission.admission === "direct" && outcomes.isCredit === false && outcomes.isCertificate === false)
    profile = calendar.pattern === "one_time" ? "workshop" : "structured";
  if (!profile)
    return {
      reason: "This demo does not support that mix of admission and outcome.",
    };
  const delivery = {
    onsite: "In person",
    online_live: "Online",
    self_paced: "Online",
    blended: "Hybrid",
    facilitated: "In person",
  }[calendar.deliveryMode];
  const plan = restoreProgramPlan({
    id: nextProgramId(existing),
    organizationId: organizations[0]!.id,
    title: start.title,
    description: start.description,
    audience: "Adults",
    profile,
    delivery,
    notes:
      "Created from your Program Studio design. Next, set up curriculum, classes, pricing, registration and the website.",
  });
  return plan
    ? { plan }
    : { reason: "Review the program name, purpose and delivery before creating the shared record." };
}
