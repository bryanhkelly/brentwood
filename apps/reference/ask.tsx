import { useState } from "react";
import {
  AssistantWorkspacePage,
  Button,
  DashboardPanel,
  Grid,
  Link,
  MetricCard,
  Stack,
  Typography,
  type NotificationItem,
} from "@becomuna/brentwood";
import { createAuthoredCourse } from "../../src/reference/fixtures/curriculum-state";
import type { AccountValues } from "./personal-account";
import type { Persona } from "./persona";
import type { scopeMeasures } from "./home-intelligence";
import { approvePilotApplicant, applicant, siteProjection, type PilotState } from "./state";
import { curriculumPath, educatorCoursePath, routes } from "./routes";

type Evidence = { id: string; label: string; href?: string };
type Proposal = {
  id: string;
  summary: string;
  details: string;
  state: "proposed" | "confirmed" | "declined";
  kind?: "enrollment" | "curriculum" | "watch";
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
type History = { active: string; threads: Thread[]; watch?: Watch };
type Destination = { path: string; label: string; detail?: string };
type AskProps = {
  persona: Persona;
  state: PilotState;
  values: AccountValues;
  onSave: (values: AccountValues) => void;
  onUpdate: (state: PilotState) => void;
  scope: ReturnType<typeof scopeMeasures>;
  context: string;
  destinations: readonly Destination[];
  notifications: readonly NotificationItem[];
  mode: "panel" | "workspace";
  onExpand?: () => void;
  onClose?: () => void;
};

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
  const { scope, notifications, destinations, persona, state, context } = props;
  const reply = (body: string, evidence?: Evidence[], proposal?: Proposal): Message => ({
    id,
    author: "assistant",
    body,
    evidence,
    proposal,
  });
  if (
    (persona === "siteHome" || persona === "practice") &&
    /create|draft|prepare/.test(query) &&
    /\bai\b|digital/.test(query) &&
    /older adults|everyday life/.test(query)
  ) {
    return reply(
      "Here is a four-session example curriculum for older adults. It is an editable draft, not published instruction.\n" +
        courseLessons.map(([title, body], i) => (i + 1) + ". " + title + " — " + body).join("\n"),
      undefined,
      {
        id,
        kind: "curriculum",
        summary: "Create " + courseTitle + " in Curriculum Studio",
        details: "Creates a new unpublished fictional course in your own curriculum library. Review before publishing.",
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
      "I can track the pilot's enrollment against 90% capacity while you use this demo. No background service or external alert is available.",
      undefined,
      {
        id,
        kind: "watch",
        summary: "Monitor pilot enrollment at 90% capacity",
        details: "Saves a local watch in My activities and compares it to the current pilot roster whenever Ask is open.",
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
    if (state.applicantEnrolled) return reply(applicant.label + " is already enrolled.");
    if (siteProjection(state).available <= 0) return reply("No pilot seats are available. No change has been made.");
    return reply(
      "I found the outstanding fictional application. Review the proposed change before confirming.",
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
      [{ id: "notifications", label: "Notification inbox", href: "#" + routes.notifications.path }],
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
  if (/context|current page|where am i/.test(query))
    return reply("Your current page is " + context + ". Your active scope is " + scope.scope + ".");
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
      "this reference demo does not use a live AI model. Try a workspace summary, attention review, or a page name" +
      (persona === "registrar" ? ", or ask to approve the pending application." : "."),
  );
}

export function ReferenceAsk(props: AskProps) {
  const [draft, setDraft] = useState("");
  const history = readHistory(props.values.askHistory);
  const active = history.threads.find((thread) => thread.id === history.active);
  const enabled = props.values.aiAssistance !== "Off";
  const persist = (next: History) => props.onSave({ ...props.values, askHistory: JSON.stringify(next) });
  const newThread = () => {
    const id = crypto.randomUUID();
    persist({ ...history, active: id, threads: [{ id, title: "New conversation", messages: [] }, ...history.threads] });
    setDraft("");
  };
  const submit = () => {
    const question = draft.trim();
    if (!enabled || !question) return;
    const thread = active ?? { id: crypto.randomUUID(), title: "New conversation", messages: [] };
    const id = crypto.randomUUID();
    const next = {
      ...thread,
      title: thread.messages.length ? thread.title : question.slice(0, 72),
      messages: [
        ...thread.messages,
        { id: id + ":question", author: "user" as const, body: question },
        response(question, id, props, thread.messages),
      ],
    };
    persist({ ...history, active: next.id, threads: [next, ...history.threads.filter((entry) => entry.id !== next.id)] });
    setDraft("");
  };
  const decide = (id: string, confirm: boolean) => {
    if (!active || !enabled) return;
    const message = active.messages.find((entry) => entry.proposal?.id === id);
    if (message?.proposal?.state !== "proposed") return;
    let receipt = "Proposal declined. No change was made.";
    let outcome: Proposal["state"] = "declined";
    let watch = history.watch;
    let evidence: Evidence[] | undefined;
    if (confirm && message.proposal.kind === "watch") {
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
      const next = props.persona === "registrar" ? approvePilotApplicant(props.state) : props.state;
      if (next !== props.state) {
        props.onUpdate(next);
        outcome = "confirmed";
        receipt =
          "Morgan Chen was enrolled in the fictional pilot. The shared roster, enrollment queue and reporting now use the updated state.";
      } else {
        receipt =
          "The action was not applied: the current role, application or capacity no longer permits the simulated transition.";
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
      threads: history.threads.map((thread) => (thread.id === active.id ? { ...thread, messages } : thread)),
    });
  };
  const site = siteProjection(props.state);
  const utilization = site.capacity ? Math.round((site.enrolled / site.capacity) * 100) : 0;
  const roleSuggestions = [
    ...suggestions,
    "Explain my current page.",
    ...(props.persona === "registrar" ? ["Approve the pending application for Morgan Chen."] : []),
    ...(props.persona === "registrar" || props.persona === "siteHome" ? ["Monitor enrollment capacity."] : []),
    ...(props.persona === "practice" || props.persona === "siteHome"
      ? ["Create an AI course for older adults."]
      : []),
    ...(props.persona === "dashboard" ? ["Help me study and practice."] : []),
  ];
  return (
    <AssistantWorkspacePage
      conversation={{
        title: "Ask",
        mode: props.mode,
        context: props.scope.scope + " · " + props.context,
        boundary:
          "Fictional workspace assistant. Conversations stay in this browser and are scoped to this persona. No live AI or external services.",
        enabled,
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
              {history.watch && (props.persona === "registrar" || props.persona === "siteHome") ? (
                <>
                  <MetricCard
                    label="Pilot enrollment capacity"
                    value={utilization + "%"}
                    hint={site.enrolled + " of " + site.capacity + " places"}
                  />
                  <Typography as="p">
                    {site.enrolled * 100 >= history.watch.threshold * site.capacity ? "Threshold reached" : "Watching"} · 90% capacity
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
              <Typography as="p" variant="caption" tone="muted">
                Local simulation only. Watches are evaluated when you open Ask; no background jobs or external alerts.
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
        },
        onNew: newThread,
        onDelete: () => {
          const threads = history.threads.filter((thread) => thread.id !== active?.id);
          persist({ ...history, active: threads[0]?.id ?? "", threads });
          setDraft("");
        },
        onReview: (id) => decide(id, true),
        onDecline: (id) => decide(id, false),
        onExpand: props.onExpand,
        onClose: props.onClose,
      }}
    />
  );
}
