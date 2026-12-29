import { communityZoneName } from "./community-schedule";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import { DraftFeedback, type DraftAccess } from "./work-draft-feedback";
import { useEffect, useRef, useState } from "react";
import { CredentialProfile } from "./credential-profile";
import {
  Button,
  BackNavigation,
  Inline,
  Field,
  Grid,
  Input,
  Select,
  Notice,
  Drawer,
  MessageComposer,
  MessagesPage,
  type MessageRow,
  LearnerRecordsPage,
  LearnerWorkPage,
  PageFrame,
  PageHeader,
  NotificationsPage,
  Link,
  Panel,
  ProductIcon,
  Typography,
  SettingsList,
  Stack,
  RecordFacts,
  type ConversationMessage,
  type NotificationItem,
  type NotificationsPageProps,
  type QueryViewState,
  useFormValidation,
} from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { AssignmentAuthor, AssignmentDetail, AssignmentDialog } from "./assignment-workflow";
import { AssignmentSourceMaterials } from "./resources";
import { assignmentSourceLessons } from "../../src/reference/fixtures/pilot-teaching";
import { assignmentStatus, releasedGrade } from "./assignment-state";
import { assessmentTitle } from "./assessment-state";
import { DailyAttendanceExperience } from "./daily-attendance";
import {
  routes,
  accountSectionPath,
  assignmentPath,
  teacherAssignmentPath,
  calendarPath,
  classPath,
  classWorkPath,
  staffClassPath,
  personRecordPath,
  learnerRecordPath,
  messageThreadPath,
  programClassTeachingPath,
  type CalendarScope,
} from "./routes";
import {
  notificationItems,
  changeNotificationStatus,
  markNotificationsRead,
  notificationDeliveryHistory,
  changeNotificationStatuses,
} from "./notification-state";
import { workspacePersona, type Workspace } from "./persona";
import { CalendarRecordExperience, ReferenceCalendar } from "./calendar";
import { enrolledPeople, instructorFor, sendPilotMessage, type PilotState } from "./state";
import { pilotWelcomeMessages } from "./instructor-message-panel";
import { academicRecordRows, academicGradeRows, academicAssessments } from "./academic-state";
import { demoLessonId } from "./ecosystem-state";
import { referenceOfferings } from "./reference-offerings";
import {
  createThread,
  postThread,
  markThreadRead,
  markWelcomeRead,
  lockDiscussion,
  hideDiscussionPost,
  participantKey,
  unreadPosts,
  type MessageParticipant,
  type MessageRole,
  type ReferenceThread,
} from "./message-state";
import {
  conversationClassTitle,
  conversationScopes,
  participantName,
  visibleConversations,
} from "./class-instruction-state";
import { personalLearningPath } from "./ecosystem-state";
import { visibleCredentialRecords } from "./record-access";
import { institutionAttribution } from "./profile-brand";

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

function shortDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(value + "T00:00:00Z"),
  );
}

type NotificationDemoStage =
  | "not-loaded"
  | "loading"
  | "ready"
  | "empty"
  | "refreshing"
  | "stale"
  | "offline"
  | "partial"
  | "error"
  | "retained-error"
  | "restricted"
  | "unavailable";

function notificationDemoState(stage: NotificationDemoStage): QueryViewState {
  const retained = (
    kind: "refreshing" | "stale" | "offline" | "partial" | "error",
    detail: string,
  ): QueryViewState => ({
    kind: "ready",
    retained: { kind, detail, lastUpdatedLabel: "December 11, 9:00 AM" },
  });
  switch (stage) {
    case "not-loaded":
      return { kind: "not-loaded", message: "Activate the example to load a fictional notification window." };
    case "loading":
      return { kind: "loading", message: "Loading notifications…", skeleton: "list" };
    case "empty":
      return { kind: "ready", isEmpty: true };
    case "refreshing":
      return retained("refreshing", "Refreshing notifications. The current list remains available.");
    case "stale":
      return retained("stale", "This list has not been refreshed since the last confirmed response.");
    case "offline":
      return retained("offline", "The device is offline. The last confirmed notifications remain available.");
    case "partial":
      return retained("partial", "Some notification metadata is unavailable. Confirmed items remain available.");
    case "error":
      return { kind: "error", message: "Notifications could not be loaded. Your local draft is unchanged." };
    case "retained-error":
      return retained("error", "The refresh failed. The last confirmed notifications remain available.");
    case "restricted":
      return { kind: "restricted", message: "This fictional role cannot access the notification window." };
    case "unavailable":
      return { kind: "unavailable", message: "Notifications are not included in this fictional configuration." };
    default:
      return { kind: "ready" };
  }
}

/** Local, fictional lifecycle controls for the existing notifications experience. */
function NotificationsStateDemo(props: NotificationsPageProps) {
  const [stage, setStage] = useState<NotificationDemoStage>("ready");
  const [draft, setDraft] = useState("");
  const retryTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      if (retryTimer.current) clearTimeout(retryTimer.current);
    },
    [],
  );
  const chooseStage = (next: NotificationDemoStage) => {
    if (retryTimer.current) clearTimeout(retryTimer.current);
    setStage(next);
  };
  const retry = () => {
    if (retryTimer.current) clearTimeout(retryTimer.current);
    setStage("refreshing");
    retryTimer.current = setTimeout(() => setStage("ready"), 300);
  };
  return (
    <Stack>
      <Panel
        title="Async state demonstration"
        description="Fictional browser-local transitions. No request, connectivity or authorization is inferred."
      >
        <Grid columns={2}>
          <Field label="Notification example state">
            <Select value={stage} onChange={(event) => chooseStage(event.target.value as NotificationDemoStage)}>
              <option value="ready">Ready</option>
              <option value="not-loaded">Not loaded</option>
              <option value="loading">Loading</option>
              <option value="empty">Empty</option>
              <option value="refreshing">Refreshing with retained content</option>
              <option value="stale">Stale with retained content</option>
              <option value="offline">Offline with retained content</option>
              <option value="partial">Partial with retained content</option>
              <option value="error">Error with retry</option>
              <option value="retained-error">Retained error with retry</option>
              <option value="restricted">Restricted</option>
              <option value="unavailable">Unavailable</option>
            </Select>
          </Field>
          <Field label="Unsaved notification draft">
            <Input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="A local note that survives transitions"
            />
          </Field>
        </Grid>
      </Panel>
      <NotificationsPage
        {...props}
        state={notificationDemoState(stage)}
        actions={<Button onClick={() => chooseStage("loading")}>Load notifications</Button>}
        onRetry={retry}
      />
    </Stack>
  );
}

const classTones = ["blue", "rose", "green", "amber", "teal", "orange"] as const;

export function SharedExperience({
  kind,
  persona: workspace,
  state,
  update,
  go,
  calendarDate,
  calendarScope,
  eventId,
  assignmentId,
  assignmentLearnerId,
  learnerRecordId,
  threadId,
  fromLesson,
  notificationValues = {},
  notificationClock,
  onManageNotification,
  storageFailed,
  focusMode = false,
  onFocusModeChange,
  messagesFrameId,
}: {
  kind: SharedKind;
  /** A persona or a created learner; behavior follows the workspace persona, records follow the workspace. */
  persona: Workspace;
  state: PilotState;
  update: (next: PilotState) => void;
  storageFailed: boolean;
  focusMode?: boolean;
  onFocusModeChange?: (focused: boolean) => void;
  go: (path: string) => void;
  calendarDate?: string;
  calendarScope?: CalendarScope;
  eventId?: string;
  assignmentId?: string;
  assignmentLearnerId?: string;
  learnerRecordId?: string;
  threadId?: string;
  fromLesson?: string;
  notificationValues?: Record<string, string>;
  notificationClock?: string;
  onManageNotification?: (item: NotificationItem, action: "snooze" | "resume" | "mute" | "follow" | "unfollow") => void;
  messagesFrameId?: string;
}) {
  const persona = workspacePersona(workspace);
  /** Whose conversations these are: the raw workspace key, so created people never resolve to a seeded persona. */
  const messageOwner = workspace;
  const demoOfferings = referenceOfferings(state);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(threadId ?? "");
  const [newThread, setNewThread] = useState(false);
  const [threadKind, setThreadKind] = useState<ReferenceThread["kind"]>("private");
  const [composeClass, setComposeClass] = useState("");
  const [composeLearner, setComposeLearner] = useState("");
  const [view, setView] = useState("all");
  const [moderationReason, setModerationReason] = useState("");
  const moderationCheck = useFormValidation(
    moderationReason.trim()
      ? []
      : [{ id: "moderation-reason", label: "Moderation reason", message: "Enter why the post is being hidden." }],
  );
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [creatingAssignment, setCreatingAssignment] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const drafts: DraftAccess = {
    values: state.workDrafts,
    storageFailed,
    write: (id, fields) => update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, id, fields) }),
    retry: () => update(state),
  };

  if (kind === "credentials" && learnerRecordId) {
    return <CredentialProfile state={state} persona={workspace} id={learnerRecordId} go={go} />;
  }
  if (learnerRecordId && (kind === "grades" || kind === "records" || kind === "reportCards")) {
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
          : academicRecordRows(state.academicRecord, kind)
        ).find((row) => row.id === learnerRecordId)
      : undefined;
    const assessment = academicAssessments.find((item) => "secondary-" + item.id === learnerRecordId);
    const back = learnerRecordPath(kind, undefined, family);
    return (
      <PageFrame width="wide" id="main-content">
        <PageHeader title={record?.title ?? "Record unavailable"} />
        <Stack gap="relaxed">
          <Link href={"#" + back}>Back to records</Link>
          {record ? (
            <Panel title="Record details">
              <RecordFacts
                items={[
                  { label: "Period", value: record.period },
                  { label: "Description", value: record.detail ?? "Learning record" },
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
    const staff = persona === "teaching";
    const permitted =
      staff || persona === "dashboard" || persona === "family" || persona === "registrar" || persona === "siteHome";
    const visible = permitted ? state.assignments.filter((record) => staff || record.state === "published") : [];
    const assignment = visible.find((record) => record.id === assignmentId);
    const workPath = (id: string) =>
      staff
        ? teacherAssignmentPath(id)
        : fromLesson && persona === "dashboard"
          ? classWorkPath(assignmentPath(id, calendarScope), fromLesson)
          : assignmentPath(id, calendarScope);
    const dueDate = assignment?.dueDate;
    const assignmentDraft = assignment
      ? state.workDrafts["dashboard:assignment-response:" + assignment.id + ":" + assignment.revision]?.response
      : undefined;
    const pilotHref =
      persona === "dashboard"
        ? "#" + classPath(pilotClass.id)
        : persona === "teaching"
          ? "#" + staffClassPath(pilotClass.id, "instructor")
          : persona === "registrar" || persona === "siteHome"
            ? "#" + routes.classRecord.path
            : undefined;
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
          due: record.dueDate ? record.dueDate + " · 5:00 PM " + communityZoneName() : undefined,
          openAllowed: !assignmentId,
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
            openAllowed: true,
            status: { label: "Released", tone: "info" as const },
          })),
      );
    return (
      <LearnerWorkPage
        view={kind}
        detailTitle={assignment?.title}
        context={assignment ? pilotClass.title : undefined}
        detailClassHref={pilotHref}
        detailMeta={assignment ? "· " + (staff ? assignment.max + " points" : pilotClass.instructor.name) : undefined}
        detailFacts={
          assignment && !staff
            ? [
                ...(dueDate
                  ? [
                      {
                        id: "due",
                        icon: "calendar" as const,
                        value: (
                          <Link
                            variant="entity"
                            href={"#" + calendarPath(dueDate, "due-" + assignment.id, calendarScope)}
                          >
                            {"Due " + shortDate(dueDate) + ", 5:00 PM PT"}
                          </Link>
                        ),
                      },
                    ]
                  : []),
                { id: "points", icon: "points" as const, value: assignment.max + " points" },
                { id: "type", icon: "document" as const, value: "Written response" },
              ]
            : undefined
        }
        detailActions={
          assignment && persona === "dashboard" ? (
            <>
              <Button onClick={() => setHelpOpen(true)}>
                <ProductIcon name="help" />
                Get help
              </Button>
              {onFocusModeChange && (
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Focus mode"
                  aria-pressed={focusMode}
                  onClick={() => onFocusModeChange(!focusMode)}
                >
                  <ProductIcon name={focusMode ? "unfocus" : "focus"} />
                </Button>
              )}
            </>
          ) : undefined
        }
        detailStatus={
          assignment && (!staff || assignment.state === "draft")
            ? {
                label:
                  persona === "dashboard" && assignmentStatus(assignment) === "Assigned" && assignmentDraft?.trim()
                    ? "In progress"
                    : assignmentStatus(assignment),
                tone: assignment.revisionRequest ? "attention" : releasedGrade(assignment) ? "success" : "info",
              }
            : undefined
        }
        state={
          !permitted || (assignmentId && !assignment)
            ? { kind: "restricted", message: "This assignment is unavailable in your workspace." }
            : { kind: "ready", rows }
        }
        query={query}
        onQueryChange={setQuery}
        assignmentHref={(id) =>
          permitted && visible.some((item) => item.id === id)
            ? "#" + workPath(id)
            : state.academicRecord.released &&
                (persona === "dashboard" || persona === "family") &&
                id.startsWith("secondary-")
              ? "#" + learnerRecordPath("grades", id, persona === "family")
              : undefined
        }
        classHref={(id) =>
          visible.some((item) => item.id === id)
            ? pilotHref
            : persona === "dashboard" && id.startsWith("secondary-") && Object.hasOwn(state.ecosystem, "demo-secondary")
              ? "#" + classPath("demo-secondary")
              : undefined
        }
        onOpen={(id) => go(workPath(id))}
        navigation={
          assignmentId ? (
            fromLesson && persona === "dashboard" ? (
              <Inline>
                <ProductIcon name="back" />
                <Link href={"#" + classPath(pilotClass.id, { lesson: fromLesson, tab: "assignments" })}>
                  Back to Class assignments
                </Link>
              </Inline>
            ) : (
              <Inline justify="between">
                <Inline>
                  <ProductIcon name="back" />
                  <Link
                    variant={staff ? "inline" : "standalone"}
                    href={"#" + (staff ? routes.teacherAssignments.path : routes.assignments.path)}
                  >
                    {staff ? "Back to assignments" : "Assignments"}
                  </Link>
                </Inline>
                {staff && (
                  <Link href={"#" + calendarPath(dueDate, dueDate ? "due-" + assignmentId : undefined, calendarScope)}>
                    Back to calendar
                  </Link>
                )}
              </Inline>
            )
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
            <>
              <AssignmentDetail
                key={assignment.id}
                record={assignment}
                records={state.assignments}
                persona={persona}
                drafts={drafts}
                learners={enrolledPeople(state)}
                initialLearner={assignmentLearnerId}
                sourceMaterials={
                  (persona === "dashboard" || staff) && assignmentSourceLessons[assignment.id]?.length ? (
                    <AssignmentSourceMaterials
                      state={state}
                      assignmentId={assignment.id}
                      openLessonAllowed={persona === "dashboard"}
                    />
                  ) : undefined
                }
                update={(assignments, clearDraft) =>
                  update({ ...state, assignments, workDrafts: clearWorkDraft(state.workDrafts, clearDraft) })
                }
              />
              <AssignmentDialog title="Get help" open={helpOpen} onClose={() => setHelpOpen(false)}>
                <Typography as="p" tone="muted">
                  {assignment.title + " · " + pilotClass.title}
                </Typography>
                <SettingsList>
                  <Link href={"#" + messageThreadPath()}>Message your instructor</Link>
                  {assignmentSourceLessons[assignment.id]?.[0] && (
                    <Link
                      href={
                        "#" +
                        classPath(pilotClass.id, {
                          lesson: assignmentSourceLessons[assignment.id]![0],
                          tab: "resources",
                        })
                      }
                    >
                      Review class resources
                    </Link>
                  )}
                </SettingsList>
              </AssignmentDialog>
            </>
          ) : staff && creatingAssignment ? (
            <AssignmentAuthor
              records={state.assignments}
              drafts={drafts}
              onSave={(assignments, clearDraft) => {
                update({ ...state, assignments, workDrafts: clearWorkDraft(state.workDrafts, clearDraft) });
                setCreatingAssignment(false);
                go(workPath(assignments.at(-1)!.id));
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
          <Inline>
            <BackNavigation
              label={persona === "family" ? "Back to My Family" : "Back to My Learning"}
              onBack={() => go(persona === "family" ? routes.familyMembers.path : routes.learning.path)}
            />
          </Inline>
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
          kind === "credentials"
            ? {
                kind: "ready",
                rows: visibleCredentialRecords(state, workspace).map((row) => ({
                  ...row,
                  issuerImageSrc: row.issuer ? institutionAttribution(row.issuer).imageSrc : undefined,
                })),
              }
            : persona === "dashboard" || persona === "family"
              ? {
                  kind: "ready",
                  rows:
                    kind === "records" || kind === "reportCards" ? academicRecordRows(state.academicRecord, kind) : [],
                }
              : { kind: "restricted", message: "Open a learner or family workspace to view these personal records." }
        }
        recordHref={(id) =>
          kind === "records" || kind === "reportCards" || kind === "credentials"
            ? "#" + learnerRecordPath(kind, id, persona === "family")
            : undefined
        }
        navigation={
          <Link href={"#" + (persona === "family" ? routes.family.path : routes.learning.path)}>Back to overview</Link>
        }
      />
    );
  }
  if (kind === "messages") {
    // Every Class conversation this workspace takes part in, as the identity it holds in that Class.
    const scopes = conversationScopes(state, messageOwner);
    const conversations = visibleConversations(state, messageOwner);
    const pilotEntry = scopes.find((item) => item.scope.classId === pilotClass.id);
    // The pilot's seeded welcome conversation is starting content between its seeded learner and instructor.
    const welcomeRole = pilotEntry?.actor.role;
    const welcome = welcomeRole ? pilotWelcomeMessages(state, welcomeRole) : [];
    const authorized = scopes.length > 0;
    const workspaceState = state.messageWorkspace;
    const entry = conversations.find((item) => item.thread.id === selected);
    const thread = entry?.thread;
    const active = (selected === "welcome" && !!welcomeRole) || !!entry;
    const counterpartOf = (item: (typeof conversations)[number]) =>
      item.thread.kind === "class_discussion"
        ? item.thread.subject
        : item.actor.role === "instructor"
          ? participantName(state, { role: "learner", id: item.thread.learnerId! })
          : participantName(state, { role: "instructor", id: item.scope.instructorId });
    const draftPrefix = (role: MessageRole) => (role === "instructor" ? "teaching" : "dashboard");
    const replyDraftKey = entry
      ? draftPrefix(entry.actor.role) + ":message-reply:" + selected + ":" + entry.actor.id
      : draftPrefix(welcomeRole ?? "learner") + ":message-reply:welcome";
    const replyDraft = { subject: "", body: drafts.values[replyDraftKey]?.body ?? "" };
    const personHref = (participant: MessageParticipant) =>
      participant.role === "instructor" || participant.id.startsWith("learner-")
        ? "#" + personRecordPath(participant.id)
        : undefined;
    const messages: ConversationMessage[] =
      selected === "welcome"
        ? welcome
        : (thread?.posts ?? []).map((post) => ({
            id: post.id,
            author: participantName(state, post.sender),
            authorHref: personHref(post.sender),
            body: post.hiddenReason ? "Message hidden by a moderator." : post.body,
            timeLabel: "Date unavailable",
            own: !!entry && participantKey(post.sender) === participantKey(entry.actor),
          }));
    const welcomeUnread = welcomeRole
      ? welcome.slice(workspaceState.welcomeRead[welcomeRole]).filter((post) => !post.own).length
      : 0;
    const rows = [
      ...(welcomeRole
        ? [
            {
              id: "welcome",
              classId: pilotClass.id,
              title: welcomeRole === "instructor" ? "Alex Morgan" : instructorFor(state).name,
              subject: "Welcome to AI & Digital Skills",
              context: pilotClass.title,
              preview: welcome.at(-1)?.body,
              time: "Dec 6",
              unread: welcomeUnread ? String(welcomeUnread) + " unread" : undefined,
              kind: "private" as const,
            },
          ]
        : []),
      ...conversations.map((item) => {
        const unread = unreadPosts(item.thread, item.actor);
        return {
          id: item.thread.id,
          classId: item.thread.classId,
          title: counterpartOf(item),
          subject: item.thread.subject,
          context: conversationClassTitle(state, item.thread.classId),
          preview: item.thread.posts.filter((post) => !post.hiddenReason).at(-1)?.body,
          time: "Date unavailable",
          unread: unread ? String(unread) + " unread" : undefined,
          kind: item.thread.kind,
        };
      }),
    ];
    const save = (next: typeof workspaceState) => {
      if (next !== workspaceState) update({ ...state, messageWorkspace: next });
    };
    const read = (id: string) => {
      if (id === "welcome")
        return welcomeRole ? markWelcomeRead(workspaceState, welcomeRole, welcome.length) : undefined;
      const item = conversations.find((row) => row.thread.id === id);
      return item ? markThreadRead(workspaceState, item.scope, item.actor, id) : undefined;
    };
    // Starting a conversation: the chosen Class, then (for its instructor) a learner or a Class discussion.
    const composeEntry = scopes.find((item) => item.scope.classId === composeClass) ?? scopes[0];
    const composeInstructor = composeEntry?.actor.role === "instructor";
    const composeKind = composeInstructor ? threadKind : "private";
    const composeLearnerId = composeInstructor
      ? composeEntry!.scope.learnerIds.includes(composeLearner)
        ? composeLearner
        : composeEntry!.scope.learnerIds[0]
      : undefined;
    const composeDraftKey = composeEntry
      ? draftPrefix(composeEntry.actor.role) +
        ":message-compose:" +
        composeEntry.scope.classId +
        ":" +
        composeKind +
        ":" +
        composeEntry.actor.id
      : "";
    const composeDraft = {
      subject: drafts.values[composeDraftKey]?.subject ?? "",
      body: drafts.values[composeDraftKey]?.body ?? "",
    };
    const newState = composeEntry
      ? createThread(
          workspaceState,
          composeEntry.scope,
          composeEntry.actor,
          composeKind,
          composeDraft.subject,
          composeDraft.body,
          composeLearnerId,
        )
      : workspaceState;
    const open = (id: string) => {
      if (!authorized || !rows.some((row) => row.id === id)) return;
      setSelected(id);
      setModerationReason("");
      const next = read(id);
      if (next) save(next);
      go(
        fromLesson && persona === "dashboard"
          ? classWorkPath(messageThreadPath(id), fromLesson)
          : messageThreadPath(id),
      );
    };
    const contextHref = (classId: string, role: MessageRole) =>
      "#" +
      (classId === pilotClass.id
        ? role === "instructor"
          ? staffClassPath(pilotClass.id, "instructor")
          : classPath(pilotClass.id)
        : role === "instructor"
          ? programClassTeachingPath(classId)
          : personalLearningPath(classId));
    const activeClassId = thread?.classId ?? pilotClass.id;
    const activePeer = selected === "welcome" ? rows[0]!.title : entry ? counterpartOf(entry) : "";
    const channelScope = scopes.find((item) => item.scope.classId === view);
    const classTone = (classId: string) =>
      classTones[scopes.findIndex((item) => item.scope.classId === classId) % classTones.length] ?? "blue";
    const instructorEntry = entry?.actor.role === "instructor" ? entry : undefined;
    return (
      <>
        <MessagesPage
          frameId={messagesFrameId}
          notices={
            fromLesson && persona === "dashboard" ? (
              <Link href={"#" + classPath(pilotClass.id, { lesson: fromLesson, tab: "discussions" })}>
                Back to Class discussions
              </Link>
            ) : undefined
          }
          mailboxes={
            authorized
              ? [
                  {
                    id: "all",
                    label: "Inbox",
                    icon: "communication",
                    count: rows.filter((row) => row.unread).length,
                  },
                  { id: "unread", label: "Unread", icon: "notifications" },
                ]
              : []
          }
          classes={scopes.map((item) => ({
            id: item.scope.classId,
            label: conversationClassTitle(state, item.scope.classId),
            tone: classTone(item.scope.classId),
            unread: rows.filter((row) => row.classId === item.scope.classId && row.unread).length,
          }))}
          view={view}
          onViewChange={(next) => {
            setView(next);
            setSelected("");
            setQuery("");
          }}
          list={{
            title: view === "unread" ? "Unread" : "Inbox",
            rows: authorized
              ? {
                  kind: "ready",
                  value: rows
                    .filter(
                      (row) =>
                        (view !== "unread" || row.unread || row.id === selected) &&
                        (row.subject + row.title).toLowerCase().includes(query.toLowerCase()),
                    )
                    .map((row): MessageRow => ({
                      id: row.id,
                      name: row.title,
                      subject: row.subject,
                      preview: row.preview,
                      time: row.time,
                      unread: !!row.unread,
                      classTag: { label: row.context, tone: classTone(row.classId) },
                      kindLabel: row.kind === "private" ? "Direct message" : "Discussion",
                    })),
                }
              : { kind: "restricted", message: "Class conversations are unavailable for this identity." },
            empty: { title: "No messages here" },
            search: { value: query, onQueryChange: setQuery },
          }}
          channel={
            channelScope && {
              title: conversationClassTitle(state, view),
              tabs: [{ id: "discussion", label: "Discussion" }],
              activeTab: "discussion",
              onTabChange: () => undefined,
              posts: {
                kind: "ready",
                value: conversations
                  .filter((item) => item.thread.classId === view && item.thread.kind === "class_discussion")
                  .map((item) => {
                    const [first] = item.thread.posts;
                    const replies = item.thread.posts.length - 1;
                    return {
                      id: item.thread.id,
                      author: first ? participantName(state, first.sender) : counterpartOf(item),
                      time: "Date unavailable",
                      title: item.thread.subject,
                      body: first?.hiddenReason ? "Message hidden by a moderator." : (first?.body ?? ""),
                      unread: !!unreadPosts(item.thread, item.actor),
                      status: item.thread.locked ? { label: "Locked", tone: "neutral" as const } : undefined,
                      open: {
                        label: replies === 1 ? "1 reply" : replies ? String(replies) + " replies" : "Reply in thread",
                        onSelect: () => open(item.thread.id),
                      },
                    };
                  }),
              },
              empty: { title: "Nothing posted yet", description: "New posts for this class will appear here." },
              actions: <Link href={contextHref(view, channelScope.actor.role)}>Open class</Link>,
            }
          }
          pane={
            selected && authorized && active
              ? {
                  kind: "conversation",
                  id: selected,
                  title: selected === "welcome" ? rows[0]!.subject : thread!.subject,
                  classTag: {
                    label: conversationClassTitle(state, activeClassId),
                    tone: classTone(activeClassId),
                  },
                  kindLabel: thread?.kind === "class_discussion" ? "Discussion" : "Direct message",
                  messages,
                  status: thread?.locked ? { label: "Locked", tone: "attention" } : undefined,
                  menu:
                    instructorEntry && thread?.kind === "class_discussion"
                      ? {
                          items: [{ id: "lock", label: thread.locked ? "Unlock discussion" : "Lock discussion" }],
                          onSelect: () =>
                            save(
                              lockDiscussion(
                                workspaceState,
                                instructorEntry.scope,
                                instructorEntry.actor,
                                thread.id,
                                !thread.locked,
                              ),
                            ),
                        }
                      : undefined,
                  controls:
                    instructorEntry && thread?.kind === "class_discussion" ? (
                      <Panel title="Discussion moderation">
                        <Stack>
                          <Field label="Moderation reason" required error={moderationCheck.error("moderation-reason")}>
                            <Input
                              id="moderation-reason"
                              value={moderationReason}
                              onChange={(event) => setModerationReason(event.target.value)}
                              maxLength={1000}
                            />
                          </Field>
                          {thread.posts
                            .filter((post) => !post.hiddenReason)
                            .map((post, index) => (
                              <Button
                                key={post.id}
                                variant="outline"
                                onClick={() => {
                                  if (!moderationCheck.check()) return;
                                  save(
                                    hideDiscussionPost(
                                      workspaceState,
                                      instructorEntry.scope,
                                      instructorEntry.actor,
                                      thread.id,
                                      post.id,
                                      moderationReason,
                                    ),
                                  );
                                  setModerationReason("");
                                }}
                              >
                                Hide post {index + 1} · {participantName(state, post.sender)}
                              </Button>
                            ))}
                        </Stack>
                      </Panel>
                    ) : undefined,
                  composer: thread?.locked
                    ? undefined
                    : {
                        label: "Message",
                        audience:
                          thread?.kind === "class_discussion"
                            ? "Everyone in " + conversationClassTitle(state, activeClassId) + " can read your reply"
                            : "Private to you and " + activePeer,
                        sendLabel:
                          thread?.kind === "class_discussion"
                            ? "Reply to class"
                            : "Send to " + activePeer.split(" ")[0],
                        value: replyDraft,
                        onChange: (value) => drafts.write(replyDraftKey, { body: value.body }),
                        state: { kind: "editing" },
                        onSend: () => {
                          if (!replyDraft.body.trim() || storageFailed) return;
                          const next =
                            selected === "welcome"
                              ? sendPilotMessage(state, welcomeRole!, replyDraft.body)
                              : {
                                  ...state,
                                  messageWorkspace: postThread(
                                    workspaceState,
                                    entry!.scope,
                                    entry!.actor,
                                    selected,
                                    replyDraft.body,
                                  ),
                                };
                          if (selected === "welcome" ? next === state : next.messageWorkspace === workspaceState)
                            return;
                          update({ ...next, workDrafts: clearWorkDraft(state.workDrafts, replyDraftKey) });
                        },
                      },
                  readOnlyReason: "This discussion is locked. You can read it, but nobody can add to it.",
                }
              : authorized && selected && !active
                ? { kind: "restricted", message: "This conversation is unavailable in your workspace." }
                : { kind: "none" }
          }
          selected={authorized ? selected : ""}
          mobileMode={authorized && selected ? "detail" : "list"}
          onSelect={open}
          onBack={() => {
            setSelected("");
            go(routes.messages.path);
          }}
          onCompose={
            authorized
              ? () => {
                  setNewThread(true);
                  setThreadKind("private");
                  setComposeClass(scopes[0]!.scope.classId);
                  setComposeLearner("");
                }
              : undefined
          }
        />
        {authorized && active && !thread?.locked && <DraftFeedback drafts={drafts} draftKey={replyDraftKey} />}
        <Drawer open={newThread && authorized} title="Start a conversation" onClose={() => setNewThread(false)}>
          {composeEntry && (
            <Stack>
              <Field label="Class">
                <Select value={composeEntry.scope.classId} onChange={(event) => setComposeClass(event.target.value)}>
                  {scopes.map((item) => (
                    <option key={item.scope.classId} value={item.scope.classId}>
                      {conversationClassTitle(state, item.scope.classId)}
                    </option>
                  ))}
                </Select>
              </Field>
              {composeInstructor && (
                <Field label="Conversation type">
                  <Select
                    value={composeKind}
                    onChange={(event) => setThreadKind(event.target.value as ReferenceThread["kind"])}
                  >
                    <option value="private">Private message</option>
                    <option value="class_discussion">Class discussion</option>
                  </Select>
                </Field>
              )}
              {composeInstructor && composeKind === "private" && (
                <Field label="Learner">
                  <Select value={composeLearnerId ?? ""} onChange={(event) => setComposeLearner(event.target.value)}>
                    {composeEntry.scope.learnerIds.map((id) => (
                      <option key={id} value={id}>
                        {participantName(state, { role: "learner", id })}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
              <MessageComposer
                label="New conversation"
                value={composeDraft}
                onChange={(value) => drafts.write(composeDraftKey, { subject: value.subject, body: value.body })}
                state={{ kind: "editing" }}
                showSubject
                canSend={newState !== workspaceState && !storageFailed}
                sendLabel="Create conversation"
                recipients={
                  <RecordFacts
                    items={[
                      {
                        label: "Recipient",
                        value:
                          composeKind === "class_discussion"
                            ? conversationClassTitle(state, composeEntry.scope.classId)
                            : composeInstructor
                              ? participantName(state, { role: "learner", id: composeLearnerId ?? "" })
                              : participantName(state, { role: "instructor", id: composeEntry.scope.instructorId }),
                      },
                    ]}
                  />
                }
                onSend={() => {
                  if (newState === workspaceState || storageFailed) return;
                  update({
                    ...state,
                    messageWorkspace: newState,
                    workDrafts: clearWorkDraft(state.workDrafts, composeDraftKey),
                  });
                  setSelected(newState.threads.at(-1)!.id);
                  go(messageThreadPath(newState.threads.at(-1)!.id));
                  setNewThread(false);
                }}
              />
              <DraftFeedback drafts={drafts} draftKey={composeDraftKey} />
              {newState === workspaceState && (
                <Notice>Enter a subject and message of at least three characters.</Notice>
              )}
            </Stack>
          )}
        </Drawer>
      </>
    );
  }
  if (kind === "notifications") {
    return (
      <NotificationsStateDemo
        feed={{
          items: notificationItems(workspace, state, notificationValues, notificationClock, demoOfferings),
          now: notificationClock,
          onManage: onManageNotification,
          filter,
          onFilterChange: setFilter,
          includeDismissed: true,
          onStatusChange: (id, status) => update(changeNotificationStatus(state, persona, id, status, demoOfferings)),
          onBulkStatusChange: (ids, status) =>
            update(changeNotificationStatuses(state, persona, ids, status, demoOfferings)),
          onReadAll: () =>
            update(markNotificationsRead(state, persona, notificationValues, notificationClock, demoOfferings)),
        }}
        preferences={
          <Button asChild variant="outline">
            <Link href={"#" + accountSectionPath("notifications")}>Notification preferences</Link>
          </Button>
        }
        deliveryHistory={
          <Panel
            title="Delivery history"
            description="Choose how to receive new notifications. External delivery is not enabled."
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
        persona={workspace}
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
      persona={workspace}
      state={state}
      scope={calendarScope}
    />
  );
}
