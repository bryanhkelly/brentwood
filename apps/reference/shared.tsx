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
  CommunicationsPage,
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
  RecordAttribution,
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
  lockDiscussion,
  hideDiscussionPost,
  type ReferenceThread,
} from "./message-state";
import { credentialLearnerName, pilotMessageActor, visibleCredentialRecords } from "./record-access";
import { institutionAttribution, siteAttribution } from "./profile-brand";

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
  credentialOwnerId,
  threadId,
  fromLesson,
  notificationValues = {},
  notificationClock,
  onManageNotification,
  queueSize,
  onQueueSizeChange,
  storageFailed,
  focusMode = false,
  onFocusModeChange,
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
  credentialOwnerId?: string;
  threadId?: string;
  fromLesson?: string;
  notificationValues?: Record<string, string>;
  notificationClock?: string;
  queueSize?: "compact" | "standard" | "wide";
  onQueueSizeChange?: (size: "compact" | "standard" | "wide") => void;
  onManageNotification?: (item: NotificationItem, action: "snooze" | "resume" | "mute" | "follow" | "unfollow") => void;
}) {
  const persona = workspacePersona(workspace);
  const demoOfferings = referenceOfferings(state);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(threadId ?? "");
  const [newThread, setNewThread] = useState(false);
  const [threadKind, setThreadKind] = useState<ReferenceThread["kind"]>("private");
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
  const replyKey = workspace + ":message-reply:" + selected;
  const composeKey = workspace + ":message-compose:" + threadKind;
  const draft = { subject: "", body: drafts.values[replyKey]?.body ?? "" };
  const newDraft = {
    subject: drafts.values[composeKey]?.subject ?? "",
    body: drafts.values[composeKey]?.body ?? "",
  };

  const administeredCredentialOwner =
    kind === "credentials" && credentialOwnerId && ["siteHome", "registrar"].includes(persona)
      ? credentialOwnerId
      : undefined;
  if (kind === "credentials" && learnerRecordId) {
    return (
      <CredentialProfile
        state={state}
        persona={workspace}
        id={learnerRecordId}
        credentialOwnerId={administeredCredentialOwner}
        go={go}
      />
    );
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
                rows: visibleCredentialRecords(state, workspace, administeredCredentialOwner).map((row) => ({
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
            ? "#" +
              learnerRecordPath(kind, id, persona === "family") +
              (administeredCredentialOwner
                ? "&" + new URLSearchParams({ workspace: persona, learner: administeredCredentialOwner }).toString()
                : "")
            : undefined
        }
        navigation={
          administeredCredentialOwner ? (
            <Notice tone="info">
              Administrator view · {credentialLearnerName(state, administeredCredentialOwner)}. Only this learner’s
              issued credentials are shown; the active workspace has not changed.
            </Notice>
          ) : (
            <Link href={"#" + (persona === "family" ? routes.family.path : routes.learning.path)}>
              Back to overview
            </Link>
          )
        }
      />
    );
  }
  if (kind === "messages") {
    const subject = "Welcome to AI & Digital Skills";
    const actor = pilotMessageActor(persona);
    const authorized = actor !== undefined;
    const sender = actor ?? "learner";
    const counterpart = sender === "instructor" ? "Alex Morgan" : instructorFor(state).name;
    const name = (actor: "learner" | "instructor") => (actor === "learner" ? "Alex Morgan" : instructorFor(state).name);
    const workspace = state.messageWorkspace;
    const learningSite = siteAttribution("community-learning-center", state.website);
    const welcome = pilotWelcomeMessages(state, sender);
    const thread = workspace.threads.find((row) => row.id === selected);
    const active = selected === "welcome" || !!thread;
    const messages: ConversationMessage[] =
      selected === "welcome"
        ? welcome
        : (thread?.posts ?? []).map((post) => ({
            id: post.id,
            author: name(post.sender),
            authorHref:
              post.sender === "instructor"
                ? "#/people/teacher"
                : persona === "teaching"
                  ? "#" + personRecordPath("alex")
                  : undefined,
            body: post.hiddenReason ? "Message hidden by a moderator." : post.body,
            timeLabel: "Date unavailable",
            own: post.sender === sender,
          }));
    const unread = (row: ReferenceThread) =>
      row.posts.slice(row.read[sender]).filter((post) => post.sender !== sender && !post.hiddenReason).length;
    const welcomeUnread = welcome.slice(workspace.welcomeRead[sender]).filter((post) => !post.own).length;
    const rows = [
      {
        id: "welcome",
        title: counterpart,
        subject,
        context: pilotClass.title,
        preview: welcome.at(-1)?.body,
        time: "Dec 6",
        unread: welcomeUnread ? String(welcomeUnread) + " unread" : undefined,
        kind: "private" as const,
      },
      ...workspace.threads.map((row) => ({
        id: row.id,
        title: row.kind === "private" ? counterpart : row.subject,
        subject: row.subject,
        context: pilotClass.title,
        preview: row.posts.filter((post) => !post.hiddenReason).at(-1)?.body,
        time: "Date unavailable",
        unread: unread(row) ? String(unread(row)) + " unread" : undefined,
        kind: row.kind,
      })),
    ];
    const save = (next: typeof workspace) => update({ ...state, messageWorkspace: next });
    const newState = authorized
      ? createThread(
          workspace,
          sender,
          threadKind,
          newDraft.subject,
          newDraft.body,
          sender === "learner" ? "instructor" : "learner",
        )
      : workspace;
    const open = (id: string) => {
      if (!authorized || !rows.some((row) => row.id === id)) return;
      setSelected(id);
      setModerationReason("");
      save(markThreadRead(workspace, sender, id, welcome.length));
      go(
        fromLesson && persona === "dashboard"
          ? classWorkPath(messageThreadPath(id), fromLesson)
          : messageThreadPath(id),
      );
    };
    return (
      <>
        <CommunicationsPage
          queueSize={queueSize}
          onQueueSizeChange={onQueueSizeChange}
          context="Community learning"
          actions={
            fromLesson && persona === "dashboard" ? (
              <Link href={"#" + classPath(pilotClass.id, { lesson: fromLesson, tab: "discussions" })}>
                Back to Class discussions
              </Link>
            ) : undefined
          }
          threads={
            authorized
              ? {
                  kind: "ready",
                  value: rows.filter(
                    (row) =>
                      (view === "all" || view === row.kind || (view === "unread" && row.unread)) &&
                      (row.subject + row.title).toLowerCase().includes(query.toLowerCase()),
                  ),
                }
              : { kind: "restricted", message: "Class conversations are unavailable for this identity." }
          }
          detail={
            selected && authorized && active
              ? {
                  kind: "ready",
                  value: {
                    id: selected,
                    title: thread?.kind === "class_discussion" ? "Class discussion" : counterpart,
                    subject: thread?.subject ?? subject,
                    participant:
                      thread?.kind === "class_discussion"
                        ? undefined
                        : {
                            name: counterpart,
                            href: "#" + personRecordPath(sender === "instructor" ? "alex" : "teacher"),
                          },
                    context: pilotClass.title,
                    facts: learningSite
                      ? [{ label: "Learning site", value: <RecordAttribution {...learningSite} /> }]
                      : undefined,
                    contextHref:
                      "#" +
                      (persona === "teaching" ? staffClassPath(pilotClass.id, "instructor") : classPath(pilotClass.id)),
                    messages,
                    presentation: thread?.kind === "class_discussion" ? "reading" : "chat",
                    status: thread?.locked ? { label: "Locked", tone: "attention" } : undefined,
                    actions: (
                      <>
                        <Button
                          variant="outline"
                          onClick={() => save(markThreadRead(workspace, sender, selected, welcome.length))}
                        >
                          Mark conversation read
                        </Button>
                        {sender === "instructor" && thread?.kind === "class_discussion" && (
                          <Button
                            variant="outline"
                            onClick={() => save(lockDiscussion(workspace, sender, thread.id, !thread.locked))}
                          >
                            {thread.locked ? "Unlock discussion" : "Lock discussion"}
                          </Button>
                        )}
                      </>
                    ),
                    messageControls:
                      sender === "instructor" && thread?.kind === "class_discussion" ? (
                        <Panel title="Discussion moderation">
                          <Stack>
                            <Field
                              label="Moderation reason"
                              required
                              error={moderationCheck.error("moderation-reason")}
                            >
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
                                    save(hideDiscussionPost(workspace, sender, thread.id, post.id, moderationReason));
                                    setModerationReason("");
                                  }}
                                >
                                  Hide post {index + 1} · {name(post.sender)}
                                </Button>
                              ))}
                          </Stack>
                        </Panel>
                      ) : undefined,
                    composer: thread?.locked
                      ? undefined
                      : {
                          value: draft,
                          onChange: (value) => drafts.write(replyKey, { body: value.body }),
                          state: { kind: "editing" },
                          onSend: () => {
                            if (!draft.body.trim() || storageFailed) return;
                            const next =
                              selected === "welcome"
                                ? sendPilotMessage(state, sender, draft.body)
                                : { ...state, messageWorkspace: postThread(workspace, sender, selected, draft.body) };
                            if (selected === "welcome" ? next === state : next.messageWorkspace === workspace) return;
                            update({ ...next, workDrafts: clearWorkDraft(state.workDrafts, replyKey) });
                          },
                        },
                  },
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
          query={query}
          onQueryChange={setQuery}
          navigation={
            authorized
              ? [
                  { id: "all", label: "All conversations" },
                  { id: "unread", label: "Unread" },
                  { id: "private", label: "Private messages" },
                  { id: "class_discussion", label: "Class discussions" },
                ]
              : undefined
          }
          activeView={view}
          onViewChange={setView}
          onCompose={
            authorized
              ? () => {
                  setNewThread(true);
                  setThreadKind("private");
                }
              : undefined
          }
        />
        {authorized && active && !thread?.locked && <DraftFeedback drafts={drafts} draftKey={replyKey} />}
        <Drawer open={newThread && authorized} title="Start a conversation" onClose={() => setNewThread(false)}>
          <Stack>
            <Field label="Conversation type">
              <Select
                value={threadKind}
                onChange={(event) => setThreadKind(event.target.value as ReferenceThread["kind"])}
              >
                <option value="private">Private message</option>
                {sender === "instructor" && <option value="class_discussion">Class discussion</option>}
              </Select>
            </Field>
            <MessageComposer
              label="New conversation"
              value={newDraft}
              onChange={(value) => drafts.write(composeKey, { subject: value.subject, body: value.body })}
              state={{ kind: "editing" }}
              showSubject
              canSend={newState !== workspace && !storageFailed}
              sendLabel="Create conversation"
              recipients={
                <RecordFacts
                  items={[{ label: "Recipient", value: threadKind === "private" ? counterpart : pilotClass.title }]}
                />
              }
              onSend={() => {
                if (newState === workspace || storageFailed) return;
                update({
                  ...state,
                  messageWorkspace: newState,
                  workDrafts: clearWorkDraft(state.workDrafts, composeKey),
                });
                setSelected(newState.threads.at(-1)!.id);
                go(messageThreadPath(newState.threads.at(-1)!.id));
                setNewThread(false);
              }}
            />
            <DraftFeedback drafts={drafts} draftKey={composeKey} />
            {newState === workspace && <Notice>Enter a subject and message of at least three characters.</Notice>}
          </Stack>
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
