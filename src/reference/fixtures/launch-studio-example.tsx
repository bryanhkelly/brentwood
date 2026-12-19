import { useState } from "react";
import {
  LaunchStudioPage,
  type LaunchStudioFact,
  type LaunchStudioPageProps,
  type LaunchStudioSection,
  type LaunchStudioTurn,
} from "../../index";

/** Fictional launch sections; the host derives these from its own launch. */
export const launchStudioSections = [
  ["site_identity", "Your site", "Name, purpose, community and contact"],
  ["delivery", "Delivery", "In person, online or both"],
  ["network_affiliation", "Network", "Independent or part of a network"],
  ["website_brand", "Website and brand", "Look, voice and public pages"],
  ["programs_curriculum", "Programs", "What you will offer first"],
  ["faculty_staffing", "Faculty and staff", "Who teaches and who helps"],
  ["outreach_recruitment", "Outreach", "How people will hear about you"],
  ["enrollment_registration", "Enrollment", "How people sign up"],
  ["operational_readiness", "Operations", "Spaces, schedules and supplies"],
  ["opening_readiness_review", "Readiness", "Ready to open"],
  ["site_operations_transition", "Handoff to operations", "Running day to day"],
] as const;

const sectionDetails: Record<string, { purpose: string; opening: string; brief: LaunchStudioFact[] }> = {
  site_identity: {
    purpose: "Tell us who your site is for, so everything that follows starts from the right place.",
    opening:
      "Let's start with your site. What is it called, and who do you hope to serve? Answer in your own words; I'll suggest what to add to your brief.",
    brief: [
      { id: "site.name", label: "Site name", value: null, required: true, state: "missing" },
      { id: "site.organization", label: "Responsible organization", value: null, required: true, state: "missing" },
      { id: "site.description", label: "Purpose", value: null, required: true, state: "missing" },
      { id: "community.served", label: "Community served", value: null, required: true, state: "missing" },
      { id: "contact.email", label: "Contact email", value: null, required: false, state: "missing" },
    ],
  },
  delivery: {
    purpose: "Decide where learning happens.",
    opening: "Will people learn with you in person, online, or both?",
    brief: [{ id: "delivery.mode", label: "Delivery", value: null, required: true, state: "missing" }],
  },
};

const fallbackDetails = {
  purpose: "Work through this part of your launch.",
  opening: "What would you like to settle in this section?",
  brief: [] as LaunchStudioFact[],
};

/** A conversation already under way in the first section. */
export const launchStudioConversation: LaunchStudioTurn[] = [
  {
    id: "t1",
    author: "person",
    state: "completed",
    body: "We're Harbor Learning, an adult learning center run by Bayview Church.",
  },
  {
    id: "t2",
    author: "assistant",
    state: "completed",
    body: "Welcome, Harbor Learning. I've suggested your site and organization names below. Who do you hope to serve first?",
    proposal: {
      id: "p1",
      state: "submitted",
      changes: [
        { label: "Site name", value: "Harbor Learning" },
        { label: "Responsible organization", value: "Bayview Church" },
      ],
    },
  },
];

type ExampleProps = Partial<Pick<LaunchStudioPageProps, "assistant" | "conversation" | "sendError" | "frameId">> & {
  initialTurns?: LaunchStudioTurn[];
  /** How the fictional assistant answers the next message. */
  replies?: "suggest" | "fail" | "uncertain";
  /** The launch overview. */
  overviewHref?: string;
  /** Where the section's form is answered instead; defaults to the overview. */
  formHref?: string;
};

/** Browser-local Launch Studio: nothing is sent to an assistant or saved. */
export function LaunchStudioExample(props: ExampleProps) {
  return <LaunchStudioPage {...useLaunchStudioProps(props)} />;
}

/** Browser-local Launch Studio state, shared by the stories and the reference application. */
export function useLaunchStudioProps({
  assistant = "available",
  conversation = { kind: "ready" },
  sendError,
  frameId,
  initialTurns = launchStudioConversation,
  replies = "suggest",
  overviewHref = "#",
  formHref = overviewHref,
}: ExampleProps = {}): LaunchStudioPageProps {
  const [current, setCurrent] = useState<string>("site_identity");
  const [turnsBySection, setTurnsBySection] = useState<Record<string, LaunchStudioTurn[]>>({
    site_identity: initialTurns,
  });
  const [briefs, setBriefs] = useState<Record<string, LaunchStudioFact[]>>(() =>
    Object.fromEntries(Object.entries(sectionDetails).map(([key, value]) => [key, value.brief])),
  );
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState<string>();
  const turns = turnsBySection[current] ?? [];
  const brief = briefs[current] ?? [];
  const details = sectionDetails[current] ?? fallbackDetails;
  const complete = (key: string) => {
    const facts = briefs[key] ?? [];
    return facts.length > 0 && facts.every((fact) => !fact.required || fact.state === "confirmed");
  };
  const sections: LaunchStudioSection[] = launchStudioSections.map(([id, title, description]) => ({
    id,
    title,
    description,
    status: id === current ? "current" : complete(id) ? "complete" : "upcoming",
  }));
  const setTurns = (next: LaunchStudioTurn[]) => setTurnsBySection({ ...turnsBySection, [current]: next });

  return {
    frameId,
    siteName: "Harbor Learning",
    sections,
    onSectionChange: (id) => {
      setCurrent(id);
      setDraft("");
    },
    section: { title: sections.find((row) => row.id === current)!.title, ...details },
    conversation,
    turns,
    assistant,
    draft,
    onDraftChange: setDraft,
    sending,
    sendError,
    onSend: () => {
      const body = draft.trim();
      setDraft("");
      setSending(body);
      window.setTimeout(() => {
        setSending(undefined);
        const index = turns.length;
        const person: LaunchStudioTurn = { id: "t" + (index + 1), author: "person", state: "completed", body };
        const reply: LaunchStudioTurn =
          replies === "suggest"
            ? {
                id: "t" + (index + 2),
                author: "assistant",
                state: "completed",
                body: "Thank you. I've suggested that for your brief.",
                proposal: {
                  id: "p" + (index + 2),
                  state: "submitted",
                  changes: [{ label: "Community served", value: body }],
                },
              }
            : {
                id: "t" + (index + 2),
                author: "assistant",
                state: replies === "fail" ? "failed" : "uncertain",
                body: null,
              };
        setTurns([...turns, person, reply]);
      }, 300);
    },
    onAcceptProposal: (id) => {
      const turn = turns.find((row) => row.proposal?.id === id);
      if (!turn?.proposal) return;
      const accepted = turn.proposal.changes;
      setBriefs({
        ...briefs,
        [current]: brief.map((fact) => {
          const change = accepted.find((row) => row.label === fact.label);
          return change ? { ...fact, value: change.value, state: "confirmed" } : fact;
        }),
      });
      setTurns(
        turns.map((row) => (row.id === turn.id ? { ...row, proposal: { ...turn.proposal!, state: "applied" } } : row)),
      );
    },
    onDeclineProposal: (id) =>
      setTurns(
        turns.map((row) =>
          row.proposal?.id === id ? { ...row, proposal: { ...row.proposal, state: "rejected" } } : row,
        ),
      ),
    brief,
    manualEntry: { label: "Answer with the form instead", href: formHref },
    overview: { label: "Launch overview", href: overviewHref },
  };
}
