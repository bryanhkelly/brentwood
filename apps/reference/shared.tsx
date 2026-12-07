import { useState } from "react";
import {
  Button,
  CommunicationsPage,
  LearnerRecordsPage,
  LearnerWorkPage,
  PageFrame,
  PageHeader,
  Notice,
  NotificationsPage,
  Link,
  Panel,
  Typography,
  Stack,
  RecordFacts,
  type ConversationMessage,
  type NotificationItem,
} from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { activities } from "../../src/reference/fixtures/pilot-teaching";
import {
  routes,
  accountSectionPath,
  assignmentPath,
  calendarPath,
  classPath,
  staffClassPath,
  personRecordPath,
  learnerRecordPath,
  type CalendarScope,
} from "./routes";
import {
  notificationItems,
  changeNotificationStatus,
  markNotificationsRead,
  notificationDeliveryHistory,
  changeNotificationStatuses,
} from "./notification-state";
import type { Persona } from "./persona";
import { CalendarRecordExperience, ReferenceCalendar } from "./calendar";
import { instructorFor, credentialProjection, sendPilotMessage, type PilotState } from "./state";
import { academicRecordRows, academicGradeRows, academicAssessments } from "./academic-state";
import { demoLessonId } from "./ecosystem-state";

export type SharedKind =
  | "assignments"
  | "grades"
  | "attendance"
  | "records"
  | "reportCards"
  | "credentials"
  | "familyRecords"
  | "messages"
  | "notifications"
  | "calendar"
  | "event";

export function SharedExperience({
  kind,
  persona,
  state,
  update,
  go,
  calendarDate,
  calendarScope,
  eventId,
  assignmentId,
  learnerRecordId,
  threadId,
  notificationValues = {},
  notificationClock,
  onManageNotification,
  queueSize,
  onQueueSizeChange,
}: {
  kind: SharedKind;
  persona: Persona;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  calendarDate?: string;
  calendarScope?: CalendarScope;
  eventId?: string;
  assignmentId?: string;
  learnerRecordId?: string;
  threadId?: string;
  notificationValues?: Record<string, string>;
  notificationClock?: string;
  queueSize?: "compact" | "standard" | "wide";
  onQueueSizeChange?: (size: "compact" | "standard" | "wide") => void;
  onManageNotification?: (item: NotificationItem, action: "snooze" | "resume" | "mute" | "follow" | "unfollow") => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(threadId === "welcome");
  const [draft, setDraft] = useState({ subject: "", body: "" });
  const [filter, setFilter] = useState<"all" | "unread">("all");

  if (
    learnerRecordId &&
    (kind === "grades" || kind === "records" || kind === "reportCards" || kind === "credentials")
  ) {
    const family = persona === "family";
    const allowed = persona === "dashboard" || family;
    const record = allowed
      ? (kind === "grades"
          ? academicGradeRows(state.academicRecord).map((row) => ({
              ...row,
              period: "December 2026",
              result: row.releasedResult,
              status: { label: "Released" },
            }))
          : kind === "credentials"
            ? credentialProjection(state).map((row) => ({ ...row, result: undefined }))
            : academicRecordRows(state.academicRecord, kind)
        ).find((row) => row.id === learnerRecordId)
      : undefined;
    const assessment = academicAssessments.find((item) => "secondary-" + item.id === learnerRecordId);
    const back = learnerRecordPath(kind, undefined, family);
    return (
      <PageFrame width="wide" id="main-content">
        <PageHeader title={record?.title ?? "Record unavailable"} eyebrow={family ? "Family" : "My learning"} />
        <Stack gap="relaxed">
          <Link href={"#" + back}>Back to records</Link>
          {record ? (
            <Panel title="Record details">
              <RecordFacts
                items={[
                  { label: "Period", value: record.period },
                  { label: "Description", value: record.detail ?? "Fictional reference record" },
                  { label: "Status", value: record.status.label },
                  ...(record.result ? [{ label: "Result", value: record.result }] : []),
                  ...(assessment && persona === "dashboard"
                    ? [
                        {
                          label: "Learning activity",
                          value: (
                            <Link
                              variant="entity"
                              href={"#" + classPath("demo-secondary", { lesson: demoLessonId(assessment.lesson) })}
                            >
                              {assessment.lesson}
                            </Link>
                          ),
                        },
                      ]
                    : []),
                ]}
              />
            </Panel>
          ) : (
            <Notice tone="attention">This record is not available in your workspace.</Notice>
          )}
        </Stack>
      </PageFrame>
    );
  }
  if (kind === "assignments" || kind === "grades") {
    const permitted = ["dashboard", "family", "teaching", "registrar", "siteHome"].includes(persona);
    const assignment = assignmentId && permitted ? activities.find((item) => item.id === assignmentId) : undefined;
    const dueDate = assignment?.dueDate;
    const pilotHref =
      persona === "dashboard"
        ? "#" + classPath(pilotClass.id)
        : persona === "teaching"
          ? "#" + staffClassPath(pilotClass.id, "instructor")
          : persona === "registrar" || persona === "siteHome"
            ? "#" + routes.classRecord.path
            : undefined;
    const rows = activities
      .filter(
        (a) =>
          (!assignmentId || (permitted && a.id === assignmentId)) &&
          (kind === "assignments" || a.id === "a1") &&
          (assignmentId || a.label.toLowerCase().includes(query.toLowerCase())),
      )
      .map((a) => ({
        id: a.id,
        title: a.label,
        className: pilotClass.title,
        detail: a.detail,
        due: a.dueDate ? a.dueDate + " · 5:00 PM Pacific" : undefined,
        openAllowed: permitted && !assignmentId,
        status: { label: a.id === "a1" ? "Released" : "Assigned", tone: "info" as const },
        releasedResult: a.id === "a1" ? state.scores["alex:a1"] + " / " + a.max : undefined,
      }));
    if (kind === "grades" && (persona === "dashboard" || persona === "family"))
      rows.push(
        ...academicGradeRows(state.academicRecord)
          .filter((row) => row.title.toLowerCase().includes(query.toLowerCase()))
          .map((row) => ({
            ...row,
            due: undefined,
            openAllowed: true,
            status: { label: "Released", tone: "info" as const },
          })),
      );
    return (
      <LearnerWorkPage
        view={kind}
        state={
          assignmentId && !assignment
            ? { kind: "restricted", message: "This assignment is unavailable in your workspace." }
            : { kind: "ready", rows }
        }
        query={query}
        onQueryChange={setQuery}
        assignmentHref={(id) =>
          permitted && activities.some((item) => item.id === id)
            ? "#" + assignmentPath(id, calendarScope)
            : state.academicRecord.released &&
                (persona === "dashboard" || persona === "family") &&
                id.startsWith("secondary-")
              ? "#" + learnerRecordPath("grades", id, persona === "family")
              : undefined
        }
        classHref={(id) =>
          activities.some((item) => item.id === id)
            ? pilotHref
            : persona === "dashboard" && id.startsWith("secondary-") && Object.hasOwn(state.ecosystem, "demo-secondary")
              ? "#" + classPath("demo-secondary")
              : undefined
        }
        onOpen={(id) => go(assignmentPath(id, calendarScope))}
        navigation={
          assignmentId ? (
            <Link href={"#" + calendarPath(dueDate, dueDate ? "due-" + assignmentId : undefined, calendarScope)}>
              Back to calendar
            </Link>
          ) : undefined
        }
        detail={
          assignment && (
            <Panel title={assignment.label} description={pilotClass.title}>
              <RecordFacts
                items={[
                  { label: "Assignment", value: assignment.label },
                  {
                    label: "Class",
                    value: pilotHref ? (
                      <Link variant="entity" href={pilotHref}>
                        {pilotClass.title}
                      </Link>
                    ) : (
                      pilotClass.title
                    ),
                  },
                  { label: "Points", value: String(assignment.max) },
                  { label: "Deadline", value: dueDate ? dueDate + " · 5:00 PM Pacific" : "No deadline recorded" },
                ]}
              />
            </Panel>
          )
        }
      />
    );
  }
  if (
    kind === "attendance" ||
    kind === "familyRecords" ||
    kind === "records" ||
    kind === "reportCards" ||
    kind === "credentials"
  ) {
    const view =
      kind === "records"
        ? "transcripts"
        : kind === "reportCards"
          ? "report-cards"
          : kind === "credentials"
            ? "credentials"
            : "attendance";
    // Noncredit completion is separate from official academic transcripts and report cards.
    // Session attendance is distinct from official daily attendance and is shown in the family dashboard.
    return (
      <LearnerRecordsPage
        view={view}
        family={kind === "familyRecords" || persona === "family"}
        state={
          persona === "dashboard" || persona === "family"
            ? {
                kind: "ready",
                rows:
                  kind === "credentials"
                    ? credentialProjection(state)
                    : kind === "records" || kind === "reportCards"
                      ? academicRecordRows(state.academicRecord, kind)
                      : [],
              }
            : { kind: "restricted", message: "Open a learner or family workspace to view these personal records." }
        }
        recordHref={(id) =>
          kind === "records" || kind === "reportCards" || kind === "credentials"
            ? "#" + learnerRecordPath(kind, id, persona === "family")
            : undefined
        }
        navigation={
          <Button
            variant="outline"
            onClick={() => go(persona === "family" ? routes.family.path : routes.learning.path)}
          >
            Back to overview
          </Button>
        }
      />
    );
  }
  if (kind === "messages") {
    const subject = "Welcome to AI & Digital Skills";
    const authorized = persona === "dashboard" || persona === "teaching";
    const sender = persona === "teaching" ? "instructor" : "learner";
    const counterpart = sender === "instructor" ? "Alex Morgan" : instructorFor(state).name;
    const messages: ConversationMessage[] = [
      {
        id: "welcome",
        author: instructorFor(state).name,
        authorHref: "#/people/teacher",
        body: "Welcome, Alex. Bring your questions to our next session.",
        timeLabel: "Dec 6",
        own: sender === "instructor",
      },
      ...state.replies.map((reply, i) => ({
        id: "reply-" + i,
        author: reply.sender === "learner" ? "Alex Morgan" : instructorFor(state).name,
        authorHref:
          reply.sender === "learner"
            ? persona === "teaching"
              ? "#" + personRecordPath("alex")
              : undefined
            : "#/people/teacher",
        body: reply.body,
        timeLabel: "Demo session",
        own: reply.sender === sender,
      })),
    ];
    return (
      <CommunicationsPage
        queueSize={queueSize}
        onQueueSizeChange={onQueueSizeChange}
        context={persona === "practice" ? "Independent educator practice" : "Community learning"}
        threads={{
          kind: "ready",
          value:
            authorized && (subject + counterpart).toLowerCase().includes(query.toLowerCase())
              ? [
                  {
                    id: "welcome",
                    title: counterpart,
                    subject,
                    context: pilotClass.title,
                    preview: messages.at(-1)?.body,
                    time: "Dec 6",
                  },
                ]
              : [],
        }}
        detail={
          selected && authorized
            ? {
                kind: "ready",
                value: {
                  id: "welcome",
                  title: counterpart,
                  participant: {
                    name: counterpart,
                    href: "#" + personRecordPath(sender === "instructor" ? "alex" : "teacher"),
                  },
                  context: pilotClass.title,
                  contextHref:
                    "#" +
                    (persona === "teaching" ? staffClassPath(pilotClass.id, "instructor") : classPath(pilotClass.id)),
                  subject,
                  messages,
                  composer: {
                    value: draft,
                    onChange: setDraft,
                    state: { kind: "editing" },
                    onSend: () => {
                      if (authorized && draft.body.trim()) update(sendPilotMessage(state, sender, draft.body));
                      setDraft({ subject: "", body: "" });
                    },
                  },
                },
              }
            : { kind: "none" }
        }
        selected={selected ? "welcome" : ""}
        mobileMode={selected ? "detail" : "list"}
        onSelect={() => setSelected(true)}
        onBack={() => setSelected(false)}
        query={query}
        onQueryChange={setQuery}
      />
    );
  }
  if (kind === "notifications") {
    return (
      <NotificationsPage
        feed={{
          items: notificationItems(persona, state, notificationValues, notificationClock),
          now: notificationClock,
          onManage: onManageNotification,
          filter,
          onFilterChange: setFilter,
          includeDismissed: true,
          onStatusChange: (id, status) => update(changeNotificationStatus(state, persona, id, status)),
          onBulkStatusChange: (ids, status) => update(changeNotificationStatuses(state, persona, ids, status)),
          onReadAll: () => update(markNotificationsRead(state, persona, notificationValues, notificationClock)),
        }}
        preferences={<Link href={"#" + accountSectionPath("notifications")}>Notification preferences</Link>}
        deliveryHistory={
          <Panel
            title="Delivery history"
            description="Delivery preferences are recorded when new demonstration events occur. No external messages are sent."
          >
            <Stack>
              {notificationDeliveryHistory(persona, state).length ? (
                notificationDeliveryHistory(persona, state).map((event) => (
                  <RecordFacts
                    key={event.id}
                    items={[
                      { label: event.title, value: event.detail },
                      { label: "Recorded", value: event.occurredAt },
                      { label: "Preferences at creation", value: event.policy },
                    ]}
                  />
                ))
              ) : (
                <Typography as="p" tone="muted">
                  No new delivery events in this scenario yet.
                </Typography>
              )}
            </Stack>
          </Panel>
        }
      />
    );
  }
  if (kind === "calendar") {
    return (
      <ReferenceCalendar
        key={persona}
        persona={persona}
        state={state}
        update={update}
        go={go}
        initialDate={calendarDate}
        scope={calendarScope}
        eventId={eventId}
      />
    );
  }
  return (
    <CalendarRecordExperience
      key={eventId ?? "m3"}
      id={eventId ?? "m3"}
      persona={persona}
      state={state}
      scope={calendarScope}
    />
  );
}
