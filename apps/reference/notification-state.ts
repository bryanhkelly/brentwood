import type { NotificationItem } from "@becomuna/brentwood";
import type { Persona } from "./persona";
import type { PilotState } from "./state";
import { routes } from "./routes";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";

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
