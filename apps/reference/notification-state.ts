import { displayDate } from "./dates.ts";
import { communityZoneName } from "./community-schedule.ts";
import {
  attendanceCells,
  classConversationScope,
  classSeatOffers,
  conversationWorkspace,
  programClass,
} from "./class-instruction-state.ts";
import type { NotificationItem } from "@becomuna/brentwood";
import {
  isLearnerRecordId,
  isStaffWorkspace,
  personas,
  workspacePersona,
  type Persona,
  type Workspace,
} from "./persona.ts";
import { instructorFor, type PilotState } from "./state.ts";
import { calendarPath, calendarRecordPath, personRecordPath, routes } from "./routes.ts";
import { canViewEvent } from "./event-state.ts";
import { initialCommercePages, readCommercePages } from "./commerce-pages-state.ts";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning.ts";
import { homeEditorial } from "./home-editorial.ts";
import { followedAnnouncements } from "./public-community.ts";
import { institutionAttribution, siteAttribution } from "./profile-brand.ts";
import {
  learningSharePeople,
  personalLearningOfferings,
  publicInstitution,
  publicLearningOffering,
  publicLearningPath,
  receivedLearningShares,
  type DemoOffering,
} from "./ecosystem-state.ts";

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

/** Alerts sent from the organization's urgent alerts page in this browser; the seeded history is not delivered. */
function sentAlerts() {
  if (typeof window === "undefined") return [];
  const seeded = new Set(initialCommercePages().alerts.map((alert) => alert.id));
  return readCommercePages().alerts.filter((alert) => !seeded.has(alert.id));
}

// Audiences of in-app site announcement campaigns, mapped to the reference personas they include.
const activeLearners = new Set<Persona>(["dashboard"]);
const siteMembers = new Set<Persona>(["dashboard", "teaching", "registrar", "siteHome"]);

/** Synthetic, role-scoped projections. Destinations are existing reference routes, not access grants. */
export function notificationItems(
  persona: Workspace,
  state: PilotState,
  values: Record<string, string> = {},
  now = new Date().toISOString(),
  offerings: readonly DemoOffering[] = personalLearningOfferings,
): NotificationItem[] {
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
            ? [item("enrollment", "Enrollment review", "Review the enrollment queue.", routes.enrollment.path)]
            : [];
  if (values.homeEditorialNotifications === "on") {
    for (const editorial of homeEditorial(workspacePersona(persona), state, values, now)) {
      rows.push(
        item(
          "editorial:" + editorial.id,
          editorial.title,
          editorial.subtitle ?? "",
          routes[workspacePersona(persona)].path,
          now,
        ),
      );
    }
  }
  if (values["Announcements:In-app"] !== "off") {
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Los_Angeles" }).format(new Date(now));
    for (const campaign of state.campaigns) {
      const shown = campaign.status === "scheduled" ? campaign.snapshot : null;
      if (
        shown?.placement !== "dashboard" ||
        !(shown.audience === "All site members" ? siteMembers : activeLearners).has(workspacePersona(persona)) ||
        shown.date > today ||
        (shown.endDate ?? "") < today
      )
        continue;
      rows.push({
        ...item(
          "site-announcement:" + campaign.id,
          shown.name,
          shown.content,
          routes.notifications.path,
          shown.date + "T17:00:00Z",
        ),
        context: "Site announcement",
      });
    }
    for (const announcement of followedAnnouncements(state.institutionFollows?.[persona] ?? [])) {
      const institution = publicInstitution(announcement.institutionId);
      if (institution) {
        const source = institutionAttribution(institution.name);
        rows.push({
          ...item(
            "institution-announcement:" + announcement.id,
            announcement.title,
            announcement.body,
            announcement.path,
            announcement.publishedAt,
          ),
          sender: { name: source.name, href: source.href, photoSrc: source.imageSrc },
          context: source.name,
          contextHref: source.href,
        });
      }
    }
  }
  // Urgent alerts reach the members of the site they were sent to (or every site), whatever their preferences.
  if (siteMembers.has(workspacePersona(persona))) {
    for (const alert of sentAlerts()) {
      rows.push({
        ...item("urgent-alert:" + alert.id, alert.title, alert.body, routes.notifications.path, alert.sentAt),
        sender: { name: alert.authorName },
        context: "Urgent alert",
      });
    }
  }
  // In-app invitation projection; no external delivery is implied.
  if (values["Calendar & scheduling:In-app"] !== "off") {
    for (const event of state.communityEvents) {
      if (!canViewEvent(event, workspacePersona(persona))) continue;
      const registration = event.registrations.find((r) => r.person === persona);
      if (!registration || registration.status === "cancelled") continue;
      const site = siteAttribution(event.publicSiteId, state.website);
      const eventContext = {
        context: site?.name ?? event.title,
        contextHref: site?.href ?? "#" + calendarRecordPath(event.id),
      };
      const status = event.status === "cancelled" ? "cancelled" : registration.status;
      const title =
        status === "cancelled"
          ? "Event cancelled"
          : status === "confirmed"
            ? "Event registration confirmed"
            : "Event waitlist";
      rows.push({
        ...item("community-event:" + event.id + ":" + status, title, event.title, calendarRecordPath(event.id)),
        ...eventContext,
      });
      if (event.status === "published" && event.scheduleRevision > 0)
        rows.push({
          ...item(
            "community-event:" + event.id + ":schedule:" + event.scheduleRevision,
            "Event rescheduled",
            event.title +
              " · " +
              displayDate(event.date) +
              " · " +
              displayDate(event.start, "time") +
              " " +
              communityZoneName(),
            calendarRecordPath(event.id),
          ),
          ...eventContext,
        });
      if (event.status === "completed" && registration.attendance === "present" && event.followup)
        rows.push({
          ...item(
            "community-event:" + event.id + ":followup",
            "Event follow-up available",
            event.title,
            calendarRecordPath(event.id),
          ),
          ...eventContext,
        });
    }
    for (const event of state.calendarEvents ?? []) {
      if (!event.invitees.includes(persona) || event.cancelled || event.responses?.[persona]) continue;
      rows.push({
        ...item("calendar-invite:" + event.id, "Calendar invitation", event.title, calendarPath(event.date, event.id)),
        context: "Personal calendar",
        contextHref: "#" + routes.calendar.path,
      });
    }
  }
  // A held seat from the Class waitlist waits for the learner's answer.
  for (const classId of Object.keys(state.classInstruction)) {
    const found = classSeatOffers(state, classId).includes(persona) ? programClass(state, classId) : undefined;
    if (found)
      rows.push(
        item(
          "seat-offer:" + classId,
          "A seat is available",
          found.planned.title + " · Accept or decline the seat held for you.",
          publicLearningPath(classId),
        ),
      );
  }
  if (values["Direct messages:In-app"] !== "off") {
    for (const share of receivedLearningShares(state.learningShares ?? [], persona)) {
      const offering = publicLearningOffering(share.offeringId, offerings);
      const sender =
        learningSharePeople.find((person) => person.id === share.sender) ??
        state.learnerAccounts
          .filter((row) => row.id === share.sender)
          .map((row) => ({ id: row.id, label: row.name }))[0];
      if (offering && sender) {
        const provider = institutionAttribution(offering.organization);
        rows.push({
          ...item(
            share.id,
            "Class recommended to you",
            sender.label + " · " + offering.title,
            publicLearningPath(offering.id),
            share.occurredAt,
          ),
          context: provider.name,
          contextHref: provider.href,
        });
      }
    }
  }
  for (const event of state.notificationEvents) {
    const definition = eventDefinitions[event.kind];
    if ((event.recipient ?? definition.persona) === persona && event.channels.includes("In-app")) {
      rows.push(item(event.id, definition.title, definition.body, definition.path, event.occurredAt));
    }
  }
  return rows.map((row) => ({
    ...row,
    ...notificationMetadata(row, persona, values, now, instructorFor(state).name),
    status:
      state.notificationStatuses[persona + ":" + row.id] ??
      (row.id === "welcome" && state.noticeRead ? "read" : row.status),
  }));
}

export function changeNotificationStatus(
  state: PilotState,
  persona: Workspace,
  id: string,
  status: NotificationItem["status"],
  offerings: readonly DemoOffering[] = personalLearningOfferings,
): PilotState {
  if (
    !notificationItems(persona, state, { homeEditorialNotifications: "on" }, undefined, offerings).some(
      (row) => row.id === id,
    )
  )
    return state;
  return {
    ...state,
    noticeRead: persona === "dashboard" && id === "welcome" ? status !== "unread" : state.noticeRead,
    notificationStatuses: { ...state.notificationStatuses, [persona + ":" + id]: status },
  };
}

export function markNotificationsRead(
  state: PilotState,
  persona: Workspace,
  values: Record<string, string> = {},
  now?: string,
  offerings: readonly DemoOffering[] = personalLearningOfferings,
): PilotState {
  return notificationItems(persona, state, values, now, offerings).reduce(
    (next, row) =>
      row.status === "unread" && !row.snoozedUntil
        ? changeNotificationStatus(next, persona, row.id, "read", offerings)
        : next,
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
  /** The workspace notified, when it is not the event kind's seeded persona (for example a Class message). */
  recipient?: Workspace;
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
        ...(typeof value.recipient === "string" &&
        (personas.some((persona) => persona === value.recipient) ||
          isLearnerRecordId(value.recipient) ||
          isStaffWorkspace(value.recipient))
          ? { recipient: value.recipient as Workspace }
          : {}),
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
  preferences: Partial<Record<string, Record<string, string>>>,
  occurredAt: string,
): PilotState {
  const events = [...next.notificationEvents];
  const add = (id: string, kind: EventKind, recipient?: Workspace) => {
    if (events.some((event) => event.id === id)) return;
    const definition = eventDefinitions[kind];
    const values = preferences[recipient ?? definition.persona] ?? {};
    const topic = kind.endsWith("Message")
      ? "digital:messages"
      : kind === "credential"
        ? "digital:learning"
        : "digital:operations";
    const muted = values["notification:topic:" + topic] === "muted";
    events.push({
      id,
      kind,
      ...(recipient ? { recipient } : {}),
      occurredAt,
      channels: muted
        ? []
        : channels.filter(
            (channel) =>
              (values[definition.category + ":" + channel] ?? (channel === "In-app" ? "on" : "off")) === "on",
          ),
      digest: values.digest ?? "Daily",
      quietHours: values.quietHours === "on",
    });
  };
  for (let index = previous.replies.length; index < next.replies.length; index++) {
    const reply = next.replies[index]!;
    add("event:reply:" + index, reply.sender === "learner" ? "learnerMessage" : "instructorMessage");
  }
  // Each new Class message notifies the other participants: the instructor, or the learner (all rostered
  // learners for a discussion).
  for (const thread of next.messageWorkspace.threads) {
    const previousCount = previous.messageWorkspace.threads.find((item) => item.id === thread.id)?.posts.length ?? 0;
    const scope = classConversationScope(next, thread.classId);
    if (!scope) continue;
    for (const post of thread.posts.slice(previousCount)) {
      const recipients =
        post.sender.role === "learner"
          ? [conversationWorkspace({ role: "instructor", id: scope.instructorId })]
          : (thread.kind === "private" ? [thread.learnerId!] : scope.learnerIds).map((id) =>
              conversationWorkspace({ role: "learner", id }),
            );
      for (const recipient of recipients)
        add(
          "event:message:" + post.id + ":" + recipient,
          post.sender.role === "learner" ? "learnerMessage" : "instructorMessage",
          recipient,
        );
    }
  }
  for (const award of next.completion.awards) {
    if (!previous.completion.awards.some((old) => old.id === award.id)) add("event:award:" + award.id, "credential");
  }
  if (!previous.applicantEnrolled && next.applicantEnrolled) add("event:enrollment:1", "enrollment");
  for (const [key, value] of Object.entries(attendanceCells(next))) {
    if (key.startsWith("alex:") && value && attendanceCells(previous)[key] !== value) {
      add("event:attendance:" + key + ":" + events.length, "attendance");
    }
  }
  return events.length === next.notificationEvents.length ? next : { ...next, notificationEvents: events };
}

/** Local audit evidence: no external provider was contacted and no send is represented as successful. */
export function notificationDeliveryHistory(persona: Workspace, state: PilotState) {
  return state.notificationEvents
    .filter((event) => (event.recipient ?? eventDefinitions[event.kind].persona) === persona)
    .map((event) => ({
      id: event.id,
      title: eventDefinitions[event.kind].title,
      occurredAt: event.occurredAt,
      detail: event.channels.length
        ? event.channels
            .map((channel) =>
              channel === "In-app" ? "In-app: available" : channel + ": external delivery unavailable",
            )
            .join(" · ")
        : "No channels enabled at creation",
      policy: "Email digest: " + event.digest + " · Quiet hours: " + (event.quietHours ? "enabled" : "disabled"),
    }))
    .reverse();
}

function notificationMetadata(
  row: NotificationItem,
  persona: Workspace,
  values: Record<string, string>,
  now: string,
  instructorName: string,
): Partial<NotificationItem> {
  const kind = row.id;
  const institutionAnnouncement = kind.startsWith("institution-announcement:");
  const learningShare = kind.startsWith("learning-share-");
  const message = kind.includes("message") || kind.startsWith("event:reply:");
  const communityEvent = kind.startsWith("community-event:");
  const calendarInvite = kind.startsWith("calendar-invite:");
  const editorial = kind.startsWith("editorial:");
  const siteAnnouncement = kind.startsWith("site-announcement:");
  const category =
    institutionAnnouncement || editorial || siteAnnouncement
      ? "Community"
      : communityEvent || calendarInvite
        ? "Schedule"
        : learningShare
          ? "Learning"
          : message
            ? "Communications"
            : kind.includes("attendance") || kind.includes("enrollment")
              ? "Operations"
              : kind.includes("grade") || kind.startsWith("event:award:")
                ? "Learning"
                : "Schedule";
  const topic = institutionAnnouncement
    ? "institution:" + row.href
    : communityEvent
      ? "community:events"
      : calendarInvite
        ? "personal:calendar"
        : editorial
          ? "community:editorial"
          : siteAnnouncement
            ? "community:site-announcements"
            : learningShare
              ? "community:learning-shares"
              : message
                ? "digital:messages"
                : category === "Operations"
                  ? "digital:operations"
                  : category === "Learning"
                    ? "digital:learning"
                    : "digital:schedule";
  const until = values["notification:snooze:" + row.id];
  const topicState = values["notification:topic:" + topic];
  return {
    category,
    context: row.context ?? (editorial ? "Community updates" : "Community Learning Center · " + pilotClass.title),
    contextHref: row.contextHref,
    topic,
    topicState: topicState === "muted" || topicState === "followed" ? topicState : undefined,
    snoozedUntil: until && Date.parse(until) > Date.parse(now) ? until : undefined,
    sender: institutionAnnouncement
      ? row.sender
      : message
        ? {
            name: persona === "teaching" ? "Alex Morgan" : instructorName,
            href: "#" + personRecordPath(persona === "teaching" ? "alex" : "teacher"),
          }
        : undefined,
    groupKey: kind.startsWith("event:reply:") ? topic : undefined,
    priority: kind === "attendance" || kind === "enrollment" ? "action-required" : "routine",
    actionLabel: institutionAnnouncement
      ? "View institution"
      : learningShare
        ? "View class"
        : kind === "attendance"
          ? "Review attendance"
          : kind === "enrollment"
            ? "Review enrollment"
            : undefined,
  };
}

export function manageNotification(
  values: Record<string, string>,
  item: NotificationItem,
  action: string,
  now: string,
) {
  const next = { ...values };
  if (action === "snooze") next["notification:snooze:" + item.id] = new Date(Date.parse(now) + 3600000).toISOString();
  if (action === "resume") delete next["notification:snooze:" + item.id];
  if (item.topic) {
    if (action === "mute" || action === "follow")
      next["notification:topic:" + item.topic] = action === "mute" ? "muted" : "followed";
    if (action === "unfollow") delete next["notification:topic:" + item.topic];
  }
  return next;
}

/** Apply a batch as one owner state transition, preserving recipient checks. */
export function changeNotificationStatuses(
  state: PilotState,
  persona: Workspace,
  ids: readonly string[],
  status: NotificationItem["status"],
  offerings: readonly DemoOffering[] = personalLearningOfferings,
): PilotState {
  return ids.reduce((next, id) => changeNotificationStatus(next, persona, id, status, offerings), state);
}
