import { displayDate } from "./dates.ts";
import { academicGradeRows, academicRecordRows } from "./academic-state.ts";
import { canViewEvent } from "./event-state.ts";
import { visibleCredentialRecords } from "./record-access.ts";
import {
  conversationClassTitle,
  conversationScopes,
  participantName,
  visibleConversations,
} from "./class-instruction-state.ts";
import {
  demoLessonId,
  demoOrganizations,
  personalLearningOfferings,
  personalLearningPath,
  publicLearningPath,
} from "./ecosystem-state.ts";
import { workspacePersona, type Workspace } from "./persona.ts";
import { lessonResources } from "./resource-state.ts";
import {
  classPath,
  calendarRecordPath,
  learnerRecordPath,
  messageThreadPath,
  personRecordPath,
  routes,
} from "./routes.ts";
import { enrolledPeople, instructorFor, launchTeamProjection, siteProjection, type PilotState } from "./state.ts";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";

export type WorkspaceRecord = { path: string; label: string; detail: string; keywords?: string };
export type WorkspaceRecordGroup = { id: string; label: string; items: WorkspaceRecord[] };

/** Reuse the same fictional visibility boundaries as the destination pages. */
export function conversationRecords(state: PilotState, workspace: Workspace): WorkspaceRecord[] {
  const pilotRole = conversationScopes(state, workspace).find((item) => item.scope.classId === pilotClass.id)?.actor
    .role;
  return [
    ...(pilotRole
      ? [
          {
            path: messageThreadPath(),
            label: "Welcome to AI & Digital Skills",
            detail: pilotRole === "learner" ? instructorFor(state).name : "Alex Morgan",
            keywords: ["Bring your questions to our next session.", ...state.replies.map((reply) => reply.body)].join(
              " ",
            ),
          },
        ]
      : []),
    ...visibleConversations(state, workspace).map(({ thread, scope, actor }) => ({
      path: messageThreadPath(thread.id),
      label: thread.subject,
      detail:
        thread.kind === "private"
          ? actor.role === "instructor"
            ? participantName(state, { role: "learner", id: thread.learnerId! })
            : participantName(state, { role: "instructor", id: scope.instructorId })
          : conversationClassTitle(state, thread.classId) + " · Class discussion",
      keywords: thread.posts
        .filter((post) => !post.hiddenReason)
        .map((post) => post.body)
        .join(" "),
    })),
  ];
}

export function learnerResourceRecords(state: PilotState): WorkspaceRecord[] {
  return pilotLessons.flatMap((lesson) => {
    const resources = lessonResources(state.resources, lesson.id);
    return [
      {
        path: classPath(pilotClass.id, { lesson: lesson.id, tab: "resources" }),
        label: lesson.title + " resources",
        detail: resources.map((resource) => resource.title).join(" · ") || "No published resources",
        keywords: resources.map((resource) => resource.body).join(" "),
      },
      {
        path: classPath(pilotClass.id, { lesson: lesson.id, tab: "notes" }),
        label: lesson.title + " notes",
        detail: "Personal session notes",
        keywords: state.notes[lesson.id],
      },
    ];
  });
}

export function additionalWorkspaceRecords(state: PilotState, workspace: Workspace): WorkspaceRecordGroup[] {
  const persona = workspacePersona(workspace);
  const groups: WorkspaceRecordGroup[] = [
    {
      id: "event-records",
      label: "Events",
      items: state.communityEvents
        .filter((event) => canViewEvent(event, persona))
        .map((event) => ({
          path: calendarRecordPath(event.id),
          label: event.title,
          detail: displayDate(event.date) + " · " + event.location,
          keywords: event.description,
        })),
    },
  ];
  const placements = state.personalLearning[workspace] ?? {};
  if (["adult", "olderAdult", "teaching"].includes(persona)) {
    groups.push({
      id: "public-learning-opportunities",
      label: "Discover classes",
      items: personalLearningOfferings
        .filter((offering) => !Object.hasOwn(placements, offering.id))
        .map((offering) => ({
          path: publicLearningPath(offering.id),
          label: offering.title,
          detail: offering.organization + " · " + offering.site,
          keywords: offering.description,
        })),
    });
  }
  groups.push({
    id: "personal-learning-records",
    label: "My personal learning",
    items: personalLearningOfferings
      .filter((offering) => Object.hasOwn(placements, offering.id))
      .flatMap((offering) => [
        {
          path: personalLearningPath(offering.id),
          label: offering.title,
          detail: offering.organization + " · Personal Class",
          keywords: offering.description,
        },
        ...offering.lessons.map((lesson) => ({
          path: personalLearningPath(offering.id) + "?" + new URLSearchParams({ lesson: demoLessonId(lesson) }),
          label: lesson,
          detail: offering.title + " · Personal learning",
        })),
      ]),
  });
  if (persona === "dashboard" || persona === "family") {
    const family = persona === "family";
    groups.push({
      id: "academic-records",
      label: "Academic records",
      items: [
        ...(["records", "reportCards"] as const).flatMap((kind) =>
          academicRecordRows(state.academicRecord, kind).map((record) => ({
            path: learnerRecordPath(kind, record.id, family),
            label: record.title,
            detail: record.detail,
          })),
        ),
        ...academicGradeRows(state.academicRecord).map((record) => ({
          path: learnerRecordPath("grades", record.id, family),
          label: record.title,
          detail: record.className + " · Released grade",
        })),
      ],
    });
  }
  groups.push({
    id: "credential-records",
    label: "Credentials",
    items: visibleCredentialRecords(state, workspace).map((record) => ({
      path: learnerRecordPath("credentials", record.id),
      label: record.title,
      detail: [record.detail, record.issuer].filter(Boolean).join(" · "),
    })),
  });
  if (persona === "siteHome") {
    const site = siteProjection(state);
    groups.push({
      id: "institution-records",
      label: "Organizations, programs and sites",
      items: [
        { path: routes.organization.path, label: site.organization, detail: "Organization" },
        { path: routes.site.path, label: site.site, detail: "Site" },
        { path: routes.program.path, label: pilotClass.title, detail: "Program" },
        { path: routes.classRecord.path, label: pilotClass.title, detail: "Class" },
        { path: routes.deployment.path, label: pilotClass.title, detail: "Site program" },
        ...demoOrganizations.map((item) => ({
          path: "/organizations/" + item.id,
          label: item.name,
          detail: item.kind,
        })),
      ],
    });
  }
  if (persona === "siteHome" || persona === "facilitation") {
    groups.push({
      id: "authorized-people",
      label: "People",
      items: [
        ...enrolledPeople(state).map((person) => ({
          path: personRecordPath(person.id),
          label: person.label,
          detail: person.detail,
        })),
        ...(persona === "siteHome"
          ? launchTeamProjection(state).map((person) => ({
              path: personRecordPath(person.id),
              label: person.name,
              detail: person.role,
            }))
          : []),
      ],
    });
  }
  return groups.filter((group) => group.items.length > 0);
}
