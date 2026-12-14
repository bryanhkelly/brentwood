import { credentialInForce, visibleCredentialRecords } from "./record-access";
import {
  personalLearningOfferings,
  personalLearningRecommendations,
  learningRecommendationReason,
  publicLearningPath,
} from "./ecosystem-state";
import { nextRoom, roomAssignments, roomName, roomLearners, roomLearningPlan } from "./room-supervision";
import { liveRoomPath } from "./routes";
import { useState, type ReactNode } from "react";
import {
  AssistantWorkspacePage,
  Button,
  DashboardPanel,
  Grid,
  FileUploader,
  Link,
  MetricCard,
  Stack,
  Typography,
  type NotificationItem,
  type AttachmentItem,
  PageSection,
} from "@becomuna/brentwood";
import { createAuthoredCourse } from "../../src/reference/fixtures/curriculum-state";
import type { AccountValues } from "./personal-account";
import type { Persona } from "./persona";
import type { scopeMeasures } from "./home-intelligence";
import { applicant, launchPreparationEvidence, pilotRegistered, siteProjection, type PilotState } from "./state";
import { executeCommand } from "./interaction-contract";
import { enrollmentOperations } from "./enrollment-operations";
import { curriculumPath, educatorCoursePath, routes } from "./routes";

type Evidence = { id: string; label: string; href?: string };
type Proposal = {
  id: string;
  summary: string;
  details: string;
  state: "proposed" | "confirmed" | "declined";
  kind?: "enrollment" | "curriculum" | "watch" | "weekly";
};
type Snapshot = { id: string; label: string; value: number | null; definition: string };
type Watch = { id: string; threshold: number };
const courseTitle = "AI for Everyday Life";
const courseLessons = [
  ["Getting comfortable with AI", "Explore what AI can and cannot do; discuss one everyday example."],
  ["Asking effective questions", "Practice writing clear questions and refining a response."],
  ["Practical everyday applications", "Try planning a meal, organizing a schedule, or drafting a message."],
  ["Using AI safely and confidently", "Check information, protect personal data, and recognize misleading output."],
] as const;
type Message = {
  id: string;
  author: "user" | "assistant" | "system";
  body: string;
  evidence?: Evidence[];
  proposal?: Proposal;
  snapshot?: Snapshot[];
};
type Thread = { id: string; title: string; messages: Message[] };
type History = { active: string; threads: Thread[]; watch?: Watch; weekly?: { lastRun?: string } };
type Destination = { path: string; label: string; detail?: string };
type AskProps = {
  persona: Persona;
  /** The organization that owns curriculum Ask creates for site administration. */
  curriculumOrganizationId: string;
  state: PilotState;
  values: AccountValues;
  onSave: (values: AccountValues) => void;
  onUpdate: (state: PilotState) => void;
  scope: ReturnType<typeof scopeMeasures>;
  context: string;
  contextPath: string;
  destinations: readonly Destination[];
  notifications: readonly NotificationItem[];
  mode: "panel" | "workspace";
  onOpenPreferences: () => void;
  onFind?: () => void;
  help?: (onExit: () => void) => ReactNode;
  onExpand?: () => void;
  onCollapse?: () => void;
  onClose?: () => void;
};

const isInstitutional = (path: string) => /^\/enrollments\/(demo-ministry|demo-secondary)$/.test(path);

const suggestions = ["What needs my attention?", "Summarize my workspace.", "Where can I find my calendar?"];

function readHistory(raw: string | undefined): History {
  try {
    const value = JSON.parse(raw ?? "{}") as History;
    if (
      typeof value.active === "string" &&
      Array.isArray(value.threads) &&
      value.threads.every(
        (thread) =>
          typeof thread.id === "string" &&
          typeof thread.title === "string" &&
          Array.isArray(thread.messages) &&
          thread.messages.every(
            (message) =>
              typeof message.id === "string" &&
              typeof message.body === "string" &&
              ["user", "assistant", "system"].includes(message.author),
          ),
      )
    )
      return value;
  } catch {
    // Ignore invalid fictional browser history.
  }
  return { active: "", threads: [] };
}

function response(question: string, id: string, props: AskProps, previous: readonly Message[]): Message {
  const query = question.trim().toLowerCase();
  const { scope, notifications, destinations, persona, state, context, contextPath } = props;
  const reply = (body: string, evidence?: Evidence[], proposal?: Proposal): Message => ({
    id,
    author: "assistant",
    body,
    evidence,
    proposal,
  });
  if (
    persona === "facilitation" &&
    /room|learner|student|class|lesson|material|handoff|assist|onsite|physically|replacement/.test(query)
  ) {
    const requested = new URLSearchParams(contextPath.split("?")[1]).get("assignment");
    const a = roomAssignments.find((x) => x.id === requested) ?? nextRoom(state),
      p = state.roomSupervision[a.id],
      people = roomLearners(a);
    const named = people.find(
      (x) => query.includes(x.label.toLowerCase()) || query.includes(x.label.split(" ")[0]!.toLowerCase()),
    );
    const plan = roomLearningPlan(state, a).filter((x) => !named || x.learnerIds.includes(named.id));
    const evidence = [{ id: "room", label: roomName(state, a), href: "#" + liveRoomPath(a.id) }];
    if (/handoff|replacement|issues|support requests/.test(query))
      return reply(
        "Room: " +
          roomName(state, a) +
          ". Responsible adult: " +
          (p?.supervisor ?? "Not opened") +
          ". Outstanding learner requests: " +
          (p?.assistance
            .filter((x) => x.status !== "resolved")
            .map(
              (x) =>
                (people.find((y) => y.id === x.learnerId)?.label ?? x.learnerId) +
                ": " +
                x.topic +
                " (" +
                x.status +
                ")",
            )
            .join("; ") || "None recorded") +
          ". Facility/technology records: " +
          (p?.records
            .filter((x) => x.kind === "facility" || x.kind === "technology")
            .map((x) => x.detail)
            .join("; ") || "None recorded") +
          ". Verify outstanding issues during handoff.",
        evidence,
      );
    if (/physically|onsite|presence|who is|still.*room/.test(query))
      return reply(
        "Recorded here: " +
          (people
            .filter((x) => p?.presence[x.id]?.status === "here")
            .map((x) => x.label)
            .join(", ") || "None") +
          ". Temporarily away: " +
          (people
            .filter((x) => p?.presence[x.id]?.status === "away")
            .map((x) => x.label)
            .join(", ") || "None") +
          ". Unconfirmed: " +
          (people
            .filter((x) => !p?.presence[x.id])
            .map((x) => x.label)
            .join(", ") || "None") +
          ". Reconcile with actual people; this is not instructional attendance.",
        evidence,
      );
    return reply(
      "Scheduled learning plan (not observed current activity):\n" +
        plan
          .map(
            (x) =>
              x.time +
              " · " +
              x.className +
              " · " +
              x.lesson +
              " — " +
              x.guidance +
              " Materials: " +
              x.materials.join("; "),
          )
          .join("\n"),
      evidence,
    );
  }
  if (
    ["adult", "olderAdult", "teaching"].includes(persona) &&
    /recommend|what should i learn|what.*learn next|upcoming class|find.*class|related class/.test(query)
  ) {
    const placements = state.personalLearning[persona] ?? {};
    const goals = state.participantIntelligence[persona]?.goals ?? [];
    const offerings = personalLearningRecommendations(placements, goals, state.participantIntelligence[persona]).slice(
      0,
      4,
    );
    return reply(
      offerings.length
        ? offerings
            .map(
              (offering) =>
                offering.title +
                " — " +
                (learningRecommendationReason(offering, placements, goals, state.participantIntelligence[persona]) ??
                  "Available to explore") +
                (offering.schedule ? " · " + offering.schedule.date : ""),
            )
            .join("\n")
        : "No additional public classes are available in this reference catalog.",
      offerings.map((offering) => ({
        id: offering.id,
        label: offering.title,
        href: "#" + publicLearningPath(offering.id),
      })),
    );
  }
  if (
    persona !== "dashboard" &&
    /my (learning|classes|courses|credentials|certificates|badges)|learning history|what should i learn/.test(query)
  ) {
    const placements = state.personalLearning[persona] ?? {};
    const records = personalLearningOfferings.filter((offering) => Object.hasOwn(placements, offering.id));
    const credentials = visibleCredentialRecords(state, persona).filter(credentialInForce);
    const evidence = records.map(
      (offering) =>
        offering.title +
        ": " +
        (placements[offering.id]?.length ?? 0) +
        " of " +
        offering.lessons.length +
        " activities completed.",
    );
    return reply(
      (evidence.length ? evidence.join("\n") : "No personal learning placements are recorded.") +
        "\nIssued credentials: " +
        (credentials.map((item) => item.title).join(", ") || "None recorded."),
      [
        { id: "learning", label: "My Learning", href: "#" + routes.learning.path },
        { id: "credentials", label: "Credential wallet", href: "#" + routes.credentials.path },
      ],
    );
  }
  if (/current page|context|where am i/.test(query))
    return reply("Your current page is " + context + ". Your active scope is " + scope.scope + ".");
  if (isInstitutional(contextPath)) {
    return reply(
      "This is a separate institutional admissions queue. Review applications in the current institutional workspace. Review and confirm admissions in the institutional workspace.",
    );
  }
  if (persona === "siteHome" && /launch|readiness|requirements|safeguarding/.test(query)) {
    const rows = launchPreparationEvidence(state);
    return reply(rows.map((row) => row.title + ": " + row.status + " — " + row.evidence).join("\n"), [
      {
        id: "launch",
        label: state.launch.opened ? "Site operations" : "Launch Studio readiness records",
        href: "#" + (state.launch.opened ? routes.site.path : routes.launch.path),
      },
    ]);
  }
  if (/weekly|every friday|every week/.test(query) && /report|summary|progress/.test(query)) {
    return reply(
      "I can save a weekly reporting activity for this workspace. In the reference app, you run it manually to generate a current snapshot.",
      undefined,
      {
        id,
        kind: "weekly",
        summary: "Save weekly workspace reporting activity",
        details: "No scheduled job or automatic delivery. Run the report from My activities.",
        state: "proposed",
      },
    );
  }
  if (/remember|memory|preference/.test(query)) {
    return reply(
      props.values.askMemory
        ? "Your saved Ask preference is: " + props.values.askMemory + ". You can edit or clear it in Ask preferences."
        : "No Ask preference is saved. Open Ask preferences to explicitly save one.",
    );
  }
  if (
    (persona === "siteHome" || persona === "practice") &&
    /create|draft|prepare/.test(query) &&
    /\bai\b|digital/.test(query) &&
    /older adults|everyday life/.test(query)
  ) {
    return reply(
      "Here is a four-session example curriculum for older adults. It is an editable draft, not published instruction.\n" +
        courseLessons.map(([title, body], i) => i + 1 + ". " + title + " — " + body).join("\n"),
      undefined,
      {
        id,
        kind: "curriculum",
        summary: "Create " + courseTitle + " in Curriculum Studio",
        details: "Creates a new unpublished course in your own curriculum library. Review before publishing.",
        state: "proposed",
      },
    );
  }
  if (
    (persona === "siteHome" || persona === "registrar") &&
    /watch|monitor|alert/.test(query) &&
    /capacity|enrollment/.test(query)
  ) {
    return reply(
      "I can track the pilot's enrollment against 90% capacity while this workspace is open. No background service or external alert is available.",
      undefined,
      {
        id,
        kind: "watch",
        summary: "Monitor pilot enrollment at 90% capacity",
        details:
          "Saves a local watch in My activities and compares it to the current pilot roster whenever Ask is open.",
        state: "proposed",
      },
    );
  }
  if (persona === "dashboard" && /quiz|tutor|study|help me understand/.test(query)) {
    return reply(
      "Let's practice evaluating information. What evidence would you look for before sharing an unfamiliar claim? Explain your reasoning first, then use your lesson resources to check it.",
      [{ id: "learning", label: "My learning", href: "#" + routes.learning.path }],
    );
  }
  if (persona === "registrar" && /\b(approve|enroll|accept)\b/.test(query) && /morgan|applic|pending/.test(query)) {
    if (pilotRegistered(state, applicant.id)) return reply(applicant.label + " is already enrolled.");
    if (siteProjection(state).available <= 0) return reply("No pilot seats are available. No change has been made.");
    return reply(
      "I found the outstanding application. Review the proposed change before confirming.",
      [{ id: "queue", label: "Enrollment queue", href: "#" + routes.enrollment.path }],
      {
        id,
        kind: "enrollment",
        summary: "Enroll " + applicant.label,
        details:
          "Adds Morgan to the pilot roster using the same local transition as the registrar. No external communication is sent.",
        state: "proposed",
      },
    );
  }
  if (/attention|unread|notification/.test(query)) {
    const unread = notifications.filter((item) => item.status === "unread" && !item.snoozedUntil);
    return reply(
      unread.length
        ? unread.map((item) => item.title + " — " + item.body).join("\n")
        : "There are no unread items in the current workspace's notification projection.",
      [
        ...unread.flatMap((item) => (item.href ? [{ id: item.id, label: item.title, href: item.href }] : [])),
        { id: "notifications", label: "Notification inbox", href: "#" + routes.notifications.path },
      ],
    );
  }
  if (/summari[sz]e|progress|report|metric|how many|status|overview|more detail|explain/.test(query)) {
    return {
      ...reply("Here is a snapshot of your current workspace.", [
        { id: "report", label: "Current workspace reporting", href: "#" + routes.scopedReporting.path },
      ]),
      snapshot: scope.measures.map(({ id, label, value, definition }) => ({ id, label, value, definition })),
    };
  }
  const terms = query
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(
      (word) =>
        word.length > 2 &&
        !["where", "can", "find", "show", "open", "the", "my", "and", "for", "please", "want"].includes(word),
    );
  const matches = destinations
    .filter((entry) => terms.some((term) => entry.label.toLowerCase().includes(term)))
    .slice(0, 5);
  if (matches.length)
    return reply(
      "Here are matching destinations in your active workspace.",
      matches.map((entry) => ({ id: entry.path, label: entry.label, href: "#" + entry.path })),
    );
  const last = previous.some((message) => message.author === "assistant");
  return reply(
    (last ? "Your previous messages are saved, but " : "") +
      "live AI responses are not available. Try a workspace summary, attention review, or a page name" +
      (persona === "registrar" ? ", or ask to approve the pending application." : "."),
  );
}

export function ReferenceAsk(props: AskProps) {
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const history = readHistory(props.values.askHistory);
  const active = history.threads.find((thread) => thread.id === history.active);
  const enabled = props.values.aiAssistance !== "Off";
  const persist = (next: History) => props.onSave({ ...props.values, askHistory: JSON.stringify(next) });
  const newThread = () => {
    const id = crypto.randomUUID();
    persist({ ...history, active: id, threads: [{ id, title: "New conversation", messages: [] }, ...history.threads] });
    setDraft("");
    setAttachments([]);
  };
  const submit = () => {
    const question = draft.trim();
    if (!enabled || !question) return;
    const thread = active ?? { id: crypto.randomUUID(), title: "New conversation", messages: [] };
    const id = crypto.randomUUID();
    const selected = attachments.filter((item) => item.state.kind === "selected");
    const answer = response(question, id, props, thread.messages);
    const next = {
      ...thread,
      title: thread.messages.length ? thread.title : question.slice(0, 72),
      messages: [
        ...thread.messages,
        {
          id: id + ":question",
          author: "user" as const,
          body: question + (selected.length ? "\nSelected files: " + selected.map((item) => item.name).join(", ") : ""),
        },
        selected.length
          ? { ...answer, body: answer.body + "\nFile contents have not been processed or uploaded." }
          : answer,
      ],
    };
    persist({
      ...history,
      active: next.id,
      threads: [next, ...history.threads.filter((entry) => entry.id !== next.id)],
    });
    setDraft("");
    setAttachments([]);
  };
  const decide = (id: string, confirm: boolean) => {
    if (!active || !enabled) return;
    const message = active.messages.find((entry) => entry.proposal?.id === id);
    if (message?.proposal?.state !== "proposed") return;
    let receipt = "Proposal declined. No change was made.";
    let outcome: Proposal["state"] = "declined";
    let watch = history.watch;
    let weekly = history.weekly;
    let evidence: Evidence[] | undefined;
    if (confirm && isInstitutional(props.contextPath)) {
      receipt = "No action was applied in this institutional admissions context.";
    } else if (confirm && message.proposal.kind === "weekly") {
      weekly = {};
      outcome = "confirmed";
      receipt = "Weekly report activity saved. Run it manually in My activities.";
    } else if (confirm && message.proposal.kind === "watch") {
      if (props.persona === "registrar" || props.persona === "siteHome") {
        watch = { id, threshold: 90 };
        outcome = "confirmed";
        receipt = "Capacity watch saved. Open My activities to inspect its current status.";
      }
    } else if (confirm && message.proposal.kind === "curriculum") {
      const educator = props.persona === "practice";
      if (educator || props.persona === "siteHome") {
        const owned = educator ? props.state.educatorAuthoredCourses : props.state.authoredCourses;
        const created = createAuthoredCourse(owned, {
          code: "AI-EVERYDAY-" + (owned.length + 1),
          title: courseTitle,
          subject: "Digital literacy",
          ...(educator ? {} : { organizationId: props.curriculumOrganizationId }),
        });
        if (created) {
          const course = {
            ...created,
            curriculum: {
              ...created.curriculum,
              draft: courseLessons.map(([title, body], i) => ({
                id: "session-" + (i + 1),
                kind: "content" as const,
                title,
                body,
                points: "",
              })),
            },
          };
          props.onUpdate(
            educator
              ? { ...props.state, educatorAuthoredCourses: [...owned, course] }
              : { ...props.state, authoredCourses: [...owned, course] },
          );
          outcome = "confirmed";
          receipt = "Unpublished curriculum created. Review and edit the four sessions in Curriculum Studio.";
          evidence = [
            {
              id: course.id,
              label: "Open curriculum draft",
              href: "#" + (educator ? educatorCoursePath(course.id) : curriculumPath(course.id)),
            },
          ];
        } else {
          receipt = "The curriculum code is already in use. No new course was created.";
        }
      }
    } else if (confirm && (message.proposal.kind === "enrollment" || message.proposal.kind === undefined)) {
      const result =
        props.persona === "registrar"
          ? executeCommand(
              enrollmentOperations.registerPilotLearner,
              props.state,
              { source: "registrar", learnerId: applicant.id },
              undefined,
            )
          : undefined;
      if (result?.status === "applied") {
        props.onUpdate(result.state);
        outcome = "confirmed";
        receipt =
          "Morgan Chen was enrolled in the program. The shared roster, enrollment queue and reporting now use the updated state.";
      } else {
        receipt =
          "The action was not applied: " +
          (result?.status === "rejected"
            ? result.error.message
            : result?.status === "unchanged"
              ? result.reason
              : "the current role does not permit enrollment.");
      }
    }
    const messages = active.messages.map((entry) =>
      entry.id === id && entry.proposal
        ? {
            ...entry,
            proposal: { ...entry.proposal, state: outcome },
          }
        : entry,
    );
    messages.push({ id: crypto.randomUUID(), author: "system", body: receipt, evidence });
    persist({
      ...history,
      watch,
      weekly,
      threads: history.threads.map((thread) => (thread.id === active.id ? { ...thread, messages } : thread)),
    });
  };
  const runReport = () => {
    const id = crypto.randomUUID();
    const thread = active ?? { id, title: "Weekly workspace report", messages: [] };
    const next: Thread = {
      ...thread,
      messages: [
        ...thread.messages,
        {
          id: id + ":report",
          author: "assistant",
          body: "Manual weekly report · " + new Date().toLocaleDateString() + " · " + props.scope.scope,
          snapshot: props.scope.measures.map(({ id, label, value, definition }) => ({ id, label, value, definition })),
          evidence: [{ id: "report", label: "Current workspace reporting", href: "#" + routes.scopedReporting.path }],
        },
      ],
    };
    persist({
      ...history,
      weekly: { lastRun: new Date().toISOString() },
      active: next.id,
      threads: [next, ...history.threads.filter((item) => item.id !== next.id)],
    });
  };
  const site = siteProjection(props.state);
  const utilization = site.capacity ? Math.round((site.enrolled / site.capacity) * 100) : 0;
  const roleSuggestions = [
    ...(props.persona === "siteHome" ? ["What is blocking launch readiness?"] : []),
    ...(props.persona === "registrar" && !isInstitutional(props.contextPath)
      ? ["Approve the pending application for Morgan Chen."]
      : []),
    ...(props.persona === "registrar" || props.persona === "siteHome" ? ["Monitor enrollment capacity."] : []),
    ...(props.persona === "practice" || props.persona === "siteHome" ? ["Create an AI course for older adults."] : []),
    ...(props.persona === "dashboard" ? ["Help me study and practice."] : []),
    ...(props.persona === "facilitation"
      ? ["Who is physically in my room?", "What should Alex be working on?", "Summarize handoff issues."]
      : []),
    ...suggestions,
  ];
  return (
    <AssistantWorkspacePage
      conversation={{
        title: "Ask",
        mode: props.mode,
        context: props.scope.scope + " · " + props.context,
        boundary: "Conversations are private to your workspace. Live AI and external services are not enabled.",
        enabled,
        onOpenPreferences: props.onOpenPreferences,
        onFind: props.onFind,
        help: props.help,
        attachmentCount: attachments.filter((item) => item.state.kind === "selected").length,
        attachments: (
          <FileUploader
            label="Attach files"
            items={attachments}
            multiple
            constraints={{ maxFiles: 3, maxBytes: 5 * 1024 * 1024 }}
            description="Local selection only. No file contents are uploaded or analyzed."
            onSelectFiles={(results) =>
              setAttachments((previous) => [
                ...previous,
                ...results.map(({ file, rejection }): AttachmentItem => ({
                  id: crypto.randomUUID(),
                  name: file.name,
                  size: file.size,
                  mimeType: file.type,
                  state: rejection ? { kind: "rejected", detail: rejection } : { kind: "selected" },
                  actions: { remove: true },
                })),
              ])
            }
            actions={{ onRemove: (id) => setAttachments((previous) => previous.filter((item) => item.id !== id)) }}
          />
        ),
        threads: history.threads,
        activeId: active?.id ?? "",
        messages: (active?.messages ?? []).map(({ snapshot, ...message }) => ({
          ...message,
          content: snapshot && (
            <Grid columns={props.mode === "panel" ? 1 : 2}>
              {snapshot.map((metric) => (
                <MetricCard
                  key={metric.id}
                  label={metric.label}
                  value={metric.value ?? "Unavailable"}
                  hint={metric.definition}
                />
              ))}
            </Grid>
          ),
        })),
        activities: (
          <DashboardPanel title="My activities">
            <Stack>
              {history.watch &&
              (props.persona === "registrar" || props.persona === "siteHome") &&
              !isInstitutional(props.contextPath) ? (
                <>
                  <MetricCard
                    label="Pilot enrollment capacity"
                    value={utilization + "%"}
                    hint={site.enrolled + " of " + site.capacity + " places"}
                  />
                  <Typography as="p">
                    {site.enrolled * 100 >= history.watch.threshold * site.capacity ? "Threshold reached" : "Watching"}{" "}
                    · 90% capacity
                  </Typography>
                  <Link href={"#" + routes.scopedReporting.path}>View current reporting</Link>
                  <Button variant="outline" onClick={() => persist({ ...history, watch: undefined })}>
                    Stop monitoring
                  </Button>
                </>
              ) : (
                <Typography as="p" tone="muted">
                  No active watches. Ask to monitor a supported workspace measure.
                </Typography>
              )}
              {history.weekly && !isInstitutional(props.contextPath) && (
                <PageSection title="Weekly workspace report" headingLevel="h3">
                  <Typography as="p">
                    {history.weekly.lastRun
                      ? "Last run: " + new Date(history.weekly.lastRun).toLocaleString()
                      : "Not yet run"}
                  </Typography>
                  <Button onClick={runReport}>Run report now</Button>
                  <Button variant="outline" onClick={() => persist({ ...history, weekly: undefined })}>
                    Remove weekly report
                  </Button>
                </PageSection>
              )}
              <Typography as="p" variant="caption" tone="muted">
                Watches are evaluated when you open Ask. Background jobs and external alerts are not enabled.
              </Typography>
            </Stack>
          </DashboardPanel>
        ),
        draft,
        suggestions: roleSuggestions,
        onDraftChange: setDraft,
        onSubmit: submit,
        onChoose: (id) => {
          persist({ ...history, active: id });
          setDraft("");
          setAttachments([]);
        },
        onNew: newThread,
        onDelete: () => {
          const threads = history.threads.filter((thread) => thread.id !== active?.id);
          persist({ ...history, active: threads[0]?.id ?? "", threads });
          setDraft("");
          setAttachments([]);
        },
        onReview: (id) => decide(id, true),
        onDecline: (id) => decide(id, false),
        onExpand: props.onExpand,
        onCollapse: props.onCollapse,
        onClose: props.onClose,
      }}
    />
  );
}
