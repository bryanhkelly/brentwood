import { distributedEvidence } from "./class-instruction-state.ts";
import { shcuParticipation } from "./organization-reporting.ts";
import { familyStudentEvidence } from "./family-state.ts";
import { demoOfferings, networkDeliveryReady, personalLearningOfferings } from "./ecosystem-state.ts";
import { referenceOfferings } from "./reference-offerings.ts";
import type { Persona } from "./persona.ts";
import { nextRoom, presenceChoices, roomLearners } from "./room-supervision.ts";
import { routes } from "./routes.ts";
import { offeringCompletion, pilotSessionCoverage, progress, siteProjection, type PilotState } from "./state.ts";
import { teachingPortfolio, teachingWork } from "./teaching-state.ts";

export type ScopedBreakdown = {
  title: string;
  columns: readonly { id: string; label: string; format: "count" }[];
  rows: readonly { id: string; label: string; values: Readonly<Record<string, number | null>>; path?: string }[];
  definition: string;
  source: string;
};

const count = (id: string, label: string) => ({ id, label, format: "count" as const });

/** Only the active role's existing browser-local projection is used. A breakdown
 * does not establish a new access grant, nor does a snapshot imply historical activity. */
export function scopedBreakdown(
  persona: Persona,
  state: PilotState,
  organizationId?: string,
): ScopedBreakdown | undefined {
  if (persona === "shcuExecutive" || organizationId === "shcu") {
    const { owned, registrations, started, finished } = shcuParticipation(state);
    return {
      title: "SHCU class participation",
      columns: [
        count("registrations", "Registrations"),
        count("started", "Started"),
        count("finished", "All activities completed"),
        count("capacity", "Capacity"),
      ],
      rows: owned.map((offering) => ({
        id: offering.id,
        label: offering.title,
        values: {
          registrations: registrations.filter((row) => row.item.id === offering.id).length,
          started: started.filter((row) => row.item.id === offering.id).length,
          finished: finished.filter((row) => row.item.id === offering.id).length,
          capacity: offering.capacity,
        },
      })),
      definition: "SHCU-specific class placements and activity stages. Reviewed outcomes require separate evidence.",
      source: "SHCU catalog and placement records",
    };
  }
  if (["national-denomination", "regional-jurisdiction", "local-congregation"].includes(organizationId ?? "")) {
    const local = referenceOfferings(state).find((offering) => offering.id === "network-local");
    const evidence = distributedEvidence(state);
    return {
      title: "Distributed Class evidence",
      columns: [count("value", "Recorded value")],
      rows: [
        {
          id: "network-local-ready",
          label: "Operational classes",
          values: { value: local ? Number(networkDeliveryReady(state.networkDistribution)) : null },
          path: "/deployments/network-local",
        },
        {
          id: "network-local-registrations",
          label: "Class registrations",
          values: { value: local ? evidence.registrations : null },
          path: "/deployments/network-local",
        },
        {
          id: "network-local-attendance",
          label: "Attended session records",
          values: { value: evidence.attended },
          path: "/deployments/network-local",
        },
        {
          id: "network-local-assessed",
          label: "Assessed learners",
          values: { value: evidence.assessed },
          path: "/deployments/network-local",
        },
        {
          id: "network-local-assessment",
          label: "Assessment points (total)",
          values: { value: evidence.points },
          path: "/deployments/network-local",
        },
        {
          id: "network-local-completions",
          label: "Reviewed completions",
          values: { value: local ? Number(offeringCompletion(state, "network-local").confirmed) : null },
          path: "/deployments/network-local",
        },
      ],
      definition:
        "Current local readiness, registration, attendance, assessment and reviewed completion evidence. Missing evidence is unavailable, not zero.",
      source: "Distributed curriculum, local placement, Class evidence and completion records",
    };
  }
  if (organizationId) return undefined;
  if (persona === "family") {
    return {
      title: "Learning and attendance by student",
      columns: [
        count("attended", "Sessions attended"),
        count("recorded", "Sessions recorded"),
        count("done", "Activities completed"),
        count("required", "Activities available"),
        count("feedback", "Released feedback"),
      ],
      rows: familyStudentEvidence(state).map((student) => ({
        id: student.id,
        label: student.name,
        values: {
          attended: student.attendance.attended,
          recorded: student.attendance.recorded,
          done: student.progress?.value ?? null,
          required: student.progress?.max ?? null,
          feedback: student.results.filter((row) => row.feedback.trim()).length,
        },
        path: routes.familyMembers.path + "?learner=" + student.id,
      })),
      definition:
        "Authorized student participation. Missing individual activity evidence remains unavailable, not zero.",
      source: "Explicit guardian relationships and recorded student-session outcomes",
    };
  }
  if (persona === "adult" || persona === "olderAdult" || persona === "dashboard") {
    const personal = persona === "adult" || persona === "olderAdult";
    const placements = personal ? (state.personalLearning[persona] ?? {}) : state.ecosystem;
    const offerings = personal ? personalLearningOfferings : referenceOfferings(state);
    const pilot = progress(state);
    const rows = personal
      ? []
      : [
          {
            id: "pilot",
            label: "AI & Digital Skills",
            values: { done: pilot.value, required: pilot.max },
            path: routes.learning.path,
          },
        ];
    for (const offering of offerings) {
      if (!Object.hasOwn(placements, offering.id)) continue;
      const activities = placements[offering.id] ?? [];
      rows.push({
        id: offering.id,
        label: offering.title,
        values: {
          done: offering.lessons.filter((lesson) => activities.includes(lesson)).length,
          required: offering.lessons.length,
        },
        path: routes.learning.path,
      });
    }
    return {
      title: "Learning activity by class",
      columns: [count("done", "Activities completed"), count("required", "Activities available")],
      rows,
      definition:
        "Completed and available activities for the represented learner; not reviewed course completion or credit.",
      source: "Current learning placements and activity records",
    };
  }
  if (persona === "teaching" || persona === "practice") {
    const work = teachingWork(state, persona);
    return {
      title: "Teaching portfolio by class",
      columns: [count("learners", "Registration records"), count("work", "Open work items")],
      rows: teachingPortfolio(state, persona).map((item) => ({
        id: item.id,
        label: item.title,
        values: { learners: item.learners, work: work.filter((row) => row.classId === item.id).length },
        path: item.path,
      })),
      definition:
        "Class-scoped registrations and outstanding work items; neither is a distinct portfolio-wide learner count.",
      source: "Assigned teaching portfolio and work queue",
    };
  }
  if (persona === "facilitation") {
    const assignment = nextRoom(state);
    const period = state.roomSupervision[assignment.id];
    const people = roomLearners(assignment);
    return {
      title: "Current room presence",
      columns: [count("people", "Expected learners")],
      rows: [
        ...presenceChoices.map((item) => ({
          id: item.id,
          label: item.label,
          values: { people: people.filter((person) => period?.presence[person.id]?.status === item.id).length },
          path: routes.liveRoom.path,
        })),
        {
          id: "unrecorded",
          label: "Unrecorded",
          values: { people: people.filter((person) => !period?.presence[person.id]).length },
          path: routes.liveRoom.path,
        },
      ],
      definition:
        "Mutually exclusive current presence outcomes for expected learners in the assigned room, not class attendance.",
      source: "Assigned room supervision records",
    };
  }
  if (persona === "registrar" || persona === "siteHome") {
    const site = siteProjection(state);
    const coverage = pilotSessionCoverage(state, "m3");
    const rows: ScopedBreakdown["rows"][number][] = [
      {
        id: "pilot",
        label: "AI & Digital Skills",
        values: {
          enrolled: site.enrolled,
          available: site.available,
          held: site.held,
          recorded: coverage?.recorded ?? null,
          unrecorded: coverage?.unrecorded ?? null,
        },
        path: persona === "registrar" ? routes.enrollment.path : routes.classes.path,
      },
    ];
    if (persona === "siteHome") {
      for (const offering of demoOfferings.filter((item) => item.site === "Community Learning Center")) {
        const registered = Number(Object.hasOwn(state.ecosystem, offering.id));
        rows.push({
          id: offering.id,
          label: offering.title,
          values: {
            enrolled: registered,
            available: Math.max(0, offering.capacity - registered),
            held: 0,
            recorded: null,
            unrecorded: null,
          },
          path: routes.classes.path,
        });
      }
    }
    return {
      title: "Class placement and capacity",
      columns: [
        count("enrolled", "Registrations"),
        count("available", "Available seats"),
        count("held", "Held seats"),
        count("recorded", "Session records"),
        count("unrecorded", "Unrecorded"),
      ],
      rows,
      definition:
        "Current placements and capacity; attendance coverage is for the current pilot roster in session m3 only.",
      source: "Pilot placement, session attendance and local offering records",
    };
  }
  if (persona === "platform") {
    const states = [...new Set(state.grantRegistry.grants.map((item) => item.state))].sort();
    return {
      title: "Role grants by state",
      columns: [count("grants", "Grant records")],
      rows: states.map((status) => ({
        id: status,
        label: status,
        values: { grants: state.grantRegistry.grants.filter((item) => item.state === status).length },
        path: routes.platform.path,
      })),
      definition: "Current role grant records by recorded lifecycle state; not active users or platform adoption.",
      source: "Reference role-grant registry",
    };
  }
  return undefined;
}
