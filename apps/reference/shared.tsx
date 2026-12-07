import { useState } from "react";
import {
  Button,
  CalendarPage,
  CommunicationsPage,
  EventProfilePage,
  LearnerRecordsPage,
  LearnerWorkPage,
  NotificationsPage,
  Link,
  Panel,
  Typography,
  Stack,
  RecordFacts,
  type CalendarPageProps,
  type ConversationMessage,
  type NotificationItem,
} from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { activities, meetings } from "../../src/reference/fixtures/pilot-teaching";
import { routes, accountSectionPath } from "./routes";
import {
  notificationItems,
  changeNotificationStatus,
  markNotificationsRead,
  notificationDeliveryHistory,
  changeNotificationStatuses,
} from "./notification-state";
import type { Persona } from "./persona";
import { instructorFor, progress, credentialProjection, sendPilotMessage, type PilotState } from "./state";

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
  notificationValues = {},
  notificationClock,
  onManageNotification,
}: {
  kind: SharedKind;
  persona: Persona;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  notificationValues?: Record<string, string>;
  notificationClock?: string;
  onManageNotification?: (item: NotificationItem, action: "snooze" | "resume" | "mute" | "follow" | "unfollow") => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(false);
  const [draft, setDraft] = useState({ subject: "", body: "" });
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [date, setDate] = useState("2026-12-07");
  const [view, setView] = useState<CalendarPageProps["view"]>("week");
  const [tab, setTab] = useState("overview");
  if (kind === "assignments" || kind === "grades") {
    const rows = activities
      .filter((a) => (kind === "assignments" || a.id === "a1") && a.label.toLowerCase().includes(query.toLowerCase()))
      .map((a) => ({
        id: a.id,
        title: a.label,
        className: pilotClass.title,
        detail: a.detail,
        status: { label: a.id === "a1" ? "Released" : "Assigned", tone: "info" as const },
        releasedResult: a.id === "a1" ? state.scores["alex:a1"] + " / " + a.max : undefined,
      }));
    return <LearnerWorkPage view={kind} state={{ kind: "ready", rows }} query={query} onQueryChange={setQuery} />;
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
        family={kind === "familyRecords"}
        state={{ kind: "ready", rows: kind === "credentials" ? credentialProjection(state) : [] }}
        navigation={
          <Button
            variant="outline"
            onClick={() => go(kind === "familyRecords" ? routes.family.path : routes.learning.path)}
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
    const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const days = Array.from({ length: 7 }, (_, i) => ({
      date: "2026-12-" + String(i + 7).padStart(2, "0"),
      label: weekdays[i] + ", December " + (i + 7),
      shortLabel: String(i + 7),
    }));
    const cells = [
      null,
      ...Array.from({ length: 31 }, (_, i) => ({
        date: "2026-12-" + String(i + 1).padStart(2, "0"),
        label: "December " + (i + 1),
        shortLabel: String(i + 1),
      })),
    ];
    return (
      <CalendarPage
        state={{
          kind: "ready",
          rows: [
            {
              id: "m3",
              date: "2026-12-07",
              title: pilotClass.title,
              timeLabel: "9:00 AM",
              description: meetings[2]?.detail,
            },
          ],
        }}
        context="Community learning"
        period="December 2026"
        timezone="Pacific time"
        weekdays={weekdays}
        cells={cells}
        weekDays={days}
        selectedDate={date}
        onDateChange={setDate}
        onEntryOpen={() => go(routes.event.path)}
        view={view}
        onViewChange={setView}
      />
    );
  }
  const result = progress(state);
  return (
    <EventProfilePage
      state={{
        kind: "ready",
        record: {
          name: pilotClass.title + " · Digital evidence",
          subtitle: "Dec 7 · 9:00 AM · Community learning center",
          facts: [
            { label: "Host", value: instructorFor(state).name },
            { label: "Class progress", value: result.value + " / " + result.max },
          ],
          agenda: "Compare independent sources and evaluate claims.",
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      actions={<Button onClick={() => go("/learning/classes/digital")}>Open class</Button>}
    />
  );
}
