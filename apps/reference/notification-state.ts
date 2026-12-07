import type { NotificationItem } from "@becomuna/brentwood";
import type { Persona } from "./persona.ts";
import type { PilotState } from "./state.ts";
import { routes } from "./routes.ts";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning.ts";

const item = (
  id: string,
  title: string,
  body: string,
  path: string,
  occurredAt = "2026-12-06T17:00:00Z",
): NotificationItem => ({
  id,
  title,
  body,
  href: "#" + path,
  occurredAt,
  status: "unread",
});

/** Synthetic, role-scoped projections. Destinations are existing reference routes, not access grants. */
export function notificationItems(persona: Persona, state: PilotState): NotificationItem[] {
  const rows =
    persona === "dashboard"
      ? [
          item("welcome", "Next class session", pilotClass.title, routes.event.path),
          item(
            "grade",
            "Reflection result available",
            "Review the released result for your class.",
            routes.grades.path,
            "2026-12-05T18:00:00Z",
          ),
          item(
            "message",
            "Instructor message",
            "Welcome to AI & Digital Skills.",
            routes.messages.path,
            "2026-12-05T16:00:00Z",
          ),
        ]
      : persona === "family"
        ? [
            item(
              "family-session",
              "Upcoming class session",
              "Review your family's upcoming learning activity.",
              routes.family.path,
            ),
          ]
        : persona === "teaching"
          ? [
              item(
                "attendance",
                "Attendance review",
                "Review attendance for AI & Digital Skills.",
                routes.staffAttendance.path,
              ),
              item(
                "instructor-message",
                "Class conversation",
                "Review your class conversation.",
                routes.messages.path,
                "2026-12-05T16:00:00Z",
              ),
            ]
          : persona === "registrar"
            ? [
                item(
                  "enrollment",
                  "Enrollment review",
                  "Review the demonstration enrollment queue.",
                  routes.enrollment.path,
                ),
              ]
            : [];
  for (const event of state.notificationEvents) {
    const definition = eventDefinitions[event.kind];
    if (definition.persona === persona && event.channels.includes("In-app")) {
      rows.push(item(event.id, definition.title, definition.body, definition.path, event.occurredAt));
    }
  }
  return rows.map((row) => ({
    ...row,
    status:
      state.notificationStatuses[persona + ":" + row.id] ??
      (row.id === "welcome" && state.noticeRead ? "read" : row.status),
  }));
}

export function changeNotificationStatus(
  state: PilotState,
  persona: Persona,
  id: string,
  status: NotificationItem["status"],
): PilotState {
  if (!notificationItems(persona, state).some((row) => row.id === id)) return state;
  return {
    ...state,
    noticeRead: persona === "dashboard" && id === "welcome" ? status !== "unread" : state.noticeRead,
    notificationStatuses: { ...state.notificationStatuses, [persona + ":" + id]: status },
  };
}

export function markNotificationsRead(state: PilotState, persona: Persona): PilotState {
  return notificationItems(persona, state).reduce(
    (next, row) => (row.status === "unread" ? changeNotificationStatus(next, persona, row.id, "read") : next),
    state,
  );
}

const eventDefinitions = {
  learnerMessage: {
    persona: "teaching",
    category: "Direct messages",
    title: "New learner message",
    body: "A learner replied in your class conversation.",
    path: routes.messages.path,
  },
  instructorMessage: {
    persona: "dashboard",
    category: "Direct messages",
    title: "New instructor message",
    body: "Your instructor replied in the class conversation.",
    path: routes.messages.path,
  },
  credential: {
    persona: "dashboard",
    category: "Grades & feedback",
    title: "New credential available",
    body: "Review your workshop completion record.",
    path: routes.credentials.path,
  },
  enrollment: {
    persona: "registrar",
    category: "Enrollment updates",
    title: "Enrollment confirmed",
    body: "The reference roster has been updated.",
    path: routes.enrollment.path,
  },
  attendance: {
    persona: "family",
    category: "Attendance",
    title: "Attendance updated",
    body: "Review the current attendance record for your learner.",
    path: routes.familyRecords.path,
  },
} as const;

type EventKind = keyof typeof eventDefinitions;
const channels = ["In-app", "Email", "SMS", "Push"] as const;
type Channel = (typeof channels)[number];

export type DemoNotificationEvent = {
  id: string;
  kind: EventKind;
  occurredAt: string;
  channels: Channel[];
  digest: string;
  quietHours: boolean;
};

export function restoreNotificationEvents(raw: unknown): DemoNotificationEvent[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  return raw.flatMap((value): DemoNotificationEvent[] => {
    if (
      !value ||
      typeof value.id !== "string" ||
      !/^event:[a-zA-Z0-9:-]{1,100}$/.test(value.id) ||
      seen.has(value.id) ||
      !Object.hasOwn(eventDefinitions, value.kind) ||
      typeof value.occurredAt !== "string" ||
      !Number.isFinite(Date.parse(value.occurredAt))
    )
      return [];
    seen.add(value.id);
    return [
      {
        id: value.id,
        kind: value.kind as EventKind,
        occurredAt: new Date(value.occurredAt).toISOString(),
        channels: channels.filter((channel) => Array.isArray(value.channels) && value.channels.includes(channel)),
        digest: ["Immediately", "Daily", "Weekly", "Never"].includes(value.digest) ? value.digest : "Daily",
        quietHours: value.quietHours === true,
      },
    ];
  });
}

/** Reconcile persisted events from confirmed local transitions; preferences affect new delivery only. */
export function reconcileNotificationEvents(
  previous: PilotState,
  next: PilotState,
  preferences: Partial<Record<Persona, Record<string, string>>>,
  occurredAt: string,
): PilotState {
  const events = [...next.notificationEvents];
  const add = (id: string, kind: EventKind) => {
    if (events.some((event) => event.id === id)) return;
    const definition = eventDefinitions[kind];
    const values = preferences[definition.persona] ?? {};
    events.push({
      id,
      kind,
      occurredAt,
      channels: channels.filter(
        (channel) => (values[definition.category + ":" + channel] ?? (channel === "In-app" ? "on" : "off")) === "on",
      ),
      digest: values.digest ?? "Daily",
      quietHours: values.quietHours === "on",
    });
  };
  for (let index = previous.replies.length; index < next.replies.length; index++) {
    const reply = next.replies[index]!;
    add("event:reply:" + index, reply.sender === "learner" ? "learnerMessage" : "instructorMessage");
  }
  for (const award of next.completion.awards) {
    if (!previous.completion.awards.some((old) => old.id === award.id)) add("event:award:" + award.id, "credential");
  }
  if (!previous.applicantEnrolled && next.applicantEnrolled) add("event:enrollment:1", "enrollment");
  for (const [key, value] of Object.entries(next.attendance)) {
    if (key.startsWith("alex:") && value && previous.attendance[key] !== value) {
      add("event:attendance:" + key + ":" + events.length, "attendance");
    }
  }
  return events.length === next.notificationEvents.length ? next : { ...next, notificationEvents: events };
}

/** Local audit evidence: no external provider was contacted and no send is represented as successful. */
export function notificationDeliveryHistory(persona: Persona, state: PilotState) {
  return state.notificationEvents
    .filter((event) => eventDefinitions[event.kind].persona === persona)
    .map((event) => ({
      id: event.id,
      title: eventDefinitions[event.kind].title,
      occurredAt: event.occurredAt,
      detail: event.channels.length
        ? event.channels
            .map((channel) => (channel === "In-app" ? "In-app: available" : channel + ": simulation only"))
            .join(" · ")
        : "No channels enabled at creation",
      policy: "Email digest: " + event.digest + " · Quiet hours: " + (event.quietHours ? "enabled" : "disabled"),
    }))
    .reverse();
}
