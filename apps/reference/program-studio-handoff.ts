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
    return { reason: "Create a program from Programs to select one authorized owning organization." };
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
      reason: "This admission and outcome combination is not represented by the shared reference program profiles.",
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
      "Created from reviewed Program Studio design. Curriculum, Class, pricing, registration and website settings require separate operational configuration.",
  });
  return plan
    ? { plan }
    : { reason: "Review the program name, purpose and delivery before creating the shared record." };
}
