import { useState } from "react";
import { AssistantWorkspacePage, type NotificationItem } from "@becomuna/brentwood";
import type { AccountValues } from "./personal-account";
import type { Persona } from "./persona";
import type { scopeMeasures } from "./home-intelligence";
import { approvePilotApplicant, applicant, siteProjection, type PilotState } from "./state";
import { routes } from "./routes";

type Evidence = { id: string; label: string; href?: string };
type Proposal = { id: string; summary: string; details: string; state: "proposed" | "confirmed" | "declined" };
type Message = {
  id: string;
  author: "user" | "assistant" | "system";
  body: string;
  evidence?: Evidence[];
  proposal?: Proposal;
};
type Thread = { id: string; title: string; messages: Message[] };
type History = { active: string; threads: Thread[] };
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
  if (persona === "registrar" && /\b(approve|enroll|accept)\b/.test(query) && /morgan|applic|pending/.test(query)) {
    if (state.applicantEnrolled) return reply(applicant.label + " is already enrolled.");
    if (siteProjection(state).available <= 0) return reply("No pilot seats are available. No change has been made.");
    return reply(
      "I found the outstanding fictional application. Review the proposed change before confirming.",
      [{ id: "queue", label: "Enrollment queue", href: "#" + routes.enrollment.path }],
      {
        id,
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
    return reply(
      scope.scope +
        "\n" +
        scope.measures
          .map((item) => item.label + ": " + (item.value ?? "Unavailable") + ". " + item.definition)
          .join("\n"),
      [{ id: "report", label: "Current workspace reporting", href: "#" + routes.scopedReporting.path }],
    );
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
    persist({ active: id, threads: [{ id, title: "New conversation", messages: [] }, ...history.threads] });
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
    persist({ active: next.id, threads: [next, ...history.threads.filter((entry) => entry.id !== next.id)] });
    setDraft("");
  };
  const decide = (id: string, confirm: boolean) => {
    if (!active || !enabled) return;
    const message = active.messages.find((entry) => entry.proposal?.id === id);
    if (message?.proposal?.state !== "proposed") return;
    let receipt = "Proposal declined. No change was made.";
    let outcome: Proposal["state"] = "declined";
    if (confirm) {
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
    messages.push({ id: crypto.randomUUID(), author: "system", body: receipt });
    persist({
      ...history,
      threads: history.threads.map((thread) => (thread.id === active.id ? { ...thread, messages } : thread)),
    });
  };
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
        messages: active?.messages ?? [],
        draft,
        suggestions:
          props.persona === "registrar"
            ? [...suggestions, "Approve the pending application for Morgan Chen."]
            : suggestions,
        onDraftChange: setDraft,
        onSubmit: submit,
        onChoose: (id) => {
          persist({ ...history, active: id });
          setDraft("");
        },
        onNew: newThread,
        onDelete: () => {
          const threads = history.threads.filter((thread) => thread.id !== active?.id);
          persist({ active: threads[0]?.id ?? "", threads });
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
