import { useState } from "react";
import {
  Button,
  CommunicationsPage,
  LearnerRecordsPage,
  LearnerWorkPage,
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
import { AssignmentAuthor, AssignmentDetail } from "./assignment-workflow";
import { assignmentStatus, releasedGrade } from "./assignment-state";
import { assessmentTitle } from "./assessment-state";
import { DailyAttendanceExperience } from "./daily-attendance";
import { routes, accountSectionPath, assignmentPath, calendarPath, type CalendarScope } from "./routes";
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
import { academicRecordRows, academicGradeRows } from "./academic-state";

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
  const [creatingAssignment, setCreatingAssignment] = useState(false);

  if (kind === "assignments" || kind === "grades") {
    const staff = persona === "teaching";
    const permitted =
      staff || persona === "dashboard" || persona === "family" || persona === "registrar" || persona === "siteHome";
    const visible = permitted ? state.assignments.filter((record) => staff || record.state === "published") : [];
    const assignment = visible.find((record) => record.id === assignmentId);
    const dueDate = assignment?.dueDate;
    const rows = visible
      .filter(
        (record) =>
          (!assignmentId || record.id === assignmentId) &&
          (kind === "assignments" || !!releasedGrade(record)) &&
          (assignmentId || record.title.toLowerCase().includes(query.toLowerCase())),
      )
      .map((record) => {
        const result = releasedGrade(record);
        return {
          id: record.id,
          title: record.title,
          className: pilotClass.title,
          detail: String(record.max) + " points",
          due: record.dueDate ? record.dueDate + " · 5:00 PM Pacific" : undefined,
          openAllowed: kind === "assignments" && !assignmentId,
          status: { label: assignmentStatus(record, staff), tone: "info" as const },
          releasedResult: result ? result.points + " / " + record.max : undefined,
          feedback: result?.feedback,
        };
      });
    if (
      kind === "grades" &&
      permitted &&
      state.assessment.released &&
      assessmentTitle.toLowerCase().includes(query.toLowerCase())
    )
      rows.push({
        id: "assessment-pilot",
        title: assessmentTitle,
        className: pilotClass.title,
        detail: "Reviewed assessment result",
        due: undefined,
        openAllowed: false,
        status: { label: "Released", tone: "info" },
        releasedResult: state.assessment.score + " / 5",
        feedback: undefined,
      });
    if (kind === "grades" && (persona === "dashboard" || persona === "family"))
      rows.push(
        ...academicGradeRows(state.academicRecord)
          .filter((row) => row.title.toLowerCase().includes(query.toLowerCase()))
          .map((row) => ({
            ...row,
            due: undefined,
            feedback: undefined,
            openAllowed: false,
            status: { label: "Released", tone: "info" as const },
          })),
      );
    return (
      <LearnerWorkPage
        view={kind}
        state={
          !permitted || (assignmentId && !assignment)
            ? { kind: "restricted", message: "This assignment is unavailable in your workspace." }
            : { kind: "ready", rows }
        }
        query={query}
        onQueryChange={setQuery}
        onOpen={(id) => go(assignmentPath(id))}
        navigation={
          assignmentId ? (
            <Link href={"#" + calendarPath(dueDate, dueDate ? "due-" + assignmentId : undefined, calendarScope)}>
              Back to calendar
            </Link>
          ) : undefined
        }
        actions={
          staff && kind === "assignments" && !assignmentId ? (
            <Button onClick={() => setCreatingAssignment(!creatingAssignment)}>
              {creatingAssignment ? "Cancel creation" : "Create assignment"}
            </Button>
          ) : undefined
        }
        detail={
          assignment ? (
            <AssignmentDetail
              key={assignment.id}
              record={assignment}
              records={state.assignments}
              persona={persona}
              update={(assignments) => update({ ...state, assignments })}
            />
          ) : staff && creatingAssignment ? (
            <AssignmentAuthor
              records={state.assignments}
              onSave={(assignments) => {
                update({ ...state, assignments });
                setCreatingAssignment(false);
                go(assignmentPath(assignments.at(-1)!.id));
              }}
            />
          ) : undefined
        }
      />
    );
  }
  if ((kind === "attendance" || kind === "familyRecords") && (persona === "dashboard" || persona === "family")) {
    return (
      <DailyAttendanceExperience
        staff={false}
        family={persona === "family"}
        state={state.dailyAttendance}
        update={(dailyAttendance) => update({ ...state, dailyAttendance })}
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
        body: "Welcome, Alex. Bring your questions to our next session.",
        timeLabel: "Dec 6",
        own: sender === "instructor",
      },
      ...state.replies.map((reply, i) => ({
        id: "reply-" + i,
        author: reply.sender === "learner" ? "Alex Morgan" : instructorFor(state).name,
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
                  context: pilotClass.title,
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
