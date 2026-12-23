import { useState } from "react";
import {
  LaunchStudioPage,
  type LaunchStudioAssistantProps,
  type LaunchStudioFact,
  type LaunchStudioMode,
  type LaunchStudioPageProps,
  type LaunchStudioSection,
  type LaunchStudioSetupSection,
  type LaunchStudioTurn,
  type SiteSetupDetailsDraft,
  type AdministrationFormState,
} from "../../index";

type PageCommandState = AdministrationFormState<SiteSetupDetailsDraft>["command"];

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

/** Fictional form-mode sections: each saves to the site's own records or opens where that work is done. */
export const launchStudioFormSections = [
  ["site_details", "Site details", "Where you meet, who you serve and how to reach you"],
  ["website_brand", "Website and brand", "Look, voice and public pages"],
  ["team", "Your team", "Invite teachers, staff and families"],
  ["programs", "Programs and classes", "What you will offer first"],
  ["readiness", "Opening readiness", "Details for review before you go live"],
] as const;

const formDestinations: Record<string, { purpose: string; description: string; label: string; summary?: string }> = {
  website_brand: {
    purpose: "Choose a look for your site and shape its public pages.",
    description: "Your brand and website are built in the website studio and published when you are ready.",
    label: "Open website and brand",
  },
  team: {
    purpose: "Bring in the people who will run and use the site.",
    description: "Invite teachers, administrators, families and learners from People.",
    label: "Invite people",
    summary: "3 invitations sent, 1 accepted",
  },
  programs: {
    purpose: "Add the programs, courses and classes you will offer.",
    description: "Programs and classes are set up in Programs.",
    label: "Open programs",
    summary: "1 program, no classes yet",
  },
  readiness: {
    purpose: "Review what is ready before the site goes live.",
    description: "Opening readiness is reviewed in the launch overview.",
    label: "Open the launch overview",
  },
};

const emptyDetails: SiteSetupDetailsDraft = {
  delivery: "in_person",
  address: { line1: "", line2: "", locality: "", region: "", postalCode: "", country: "" },
  mailingSameAsPhysical: true,
  mailingAddress: { line1: "", line2: "", locality: "", region: "", postalCode: "", country: "" },
  description: "",
  communityServed: "",
  contactEmail: "",
  contactPhone: "",
  websiteUrl: "",
};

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

type ExampleProps = Partial<
  Pick<LaunchStudioAssistantProps, "assistant" | "conversation" | "sendError" | "frameId">
> & {
  /** The mode shown first; the toggle switches between them. */
  initialMode?: LaunchStudioMode;
  initialTurns?: LaunchStudioTurn[];
  /** How the fictional assistant answers the next message. */
  replies?: "suggest" | "fail" | "uncertain";
  /** The launch overview. */
  overviewHref?: string;
  /** Where the section's form is answered instead; defaults to the overview. */
  formHref?: string;
  /** False shows forms only, as when no assistant is configured. */
  assistantAvailable?: boolean;
  /** Present when the site has in-person spaces and can't move online yet. */
  onlineBlocked?: { message: string; action?: { label: string; href: string } };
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
  initialMode = "assistant",
  assistantAvailable,
  onlineBlocked,
}: ExampleProps = {}): LaunchStudioPageProps {
  const [mode, setMode] = useState<LaunchStudioMode>(initialMode);
  const [formCurrent, setFormCurrent] = useState<string>("site_details");
  const [details, setDetailsDraft] = useState<SiteSetupDetailsDraft>(emptyDetails);
  const [saved, setSaved] = useState<SiteSetupDetailsDraft>(emptyDetails);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [story, setStory] = useState("");
  const [savedStory, setSavedStory] = useState("");
  const [storySave, setStorySave] = useState<PageCommandState>({ kind: "idle" });
  const [storyConsent, setStoryConsent] = useState(false);
  const [storyConsentState, setStoryConsentState] = useState<PageCommandState>({ kind: "idle" });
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
  const sectionCopy = sectionDetails[current] ?? fallbackDetails;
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
  const onModeChange = (next: LaunchStudioMode) => setMode(next);

  if (mode === "forms") {
    const errors: Partial<Record<keyof SiteSetupDetailsDraft, string>> = {};
    if (details.delivery !== "online" && !details.address.line1.trim()) errors.address = "Enter the street address.";
    if ((details.delivery === "online" || !details.mailingSameAsPhysical) && !details.mailingAddress.line1.trim())
      errors.mailingAddress = "Enter the mailing address.";
    if (details.contactEmail.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(details.contactEmail.trim()))
      errors.contactEmail = "Enter an email address like name@example.org.";
    if (details.websiteUrl.trim() && !details.websiteUrl.trim().startsWith("https://"))
      errors.websiteUrl = "Enter an address that starts with https://.";
    const detailsComplete = Boolean(saved.description && saved.communityServed);
    const formSectionRows: LaunchStudioSection[] = launchStudioFormSections.map(([id, title, description]) => ({
      id,
      title,
      description,
      status: id === formCurrent ? "current" : id === "site_details" && detailsComplete ? "complete" : "upcoming",
    }));
    const destination = formDestinations[formCurrent];
    const setup: LaunchStudioSetupSection = destination
      ? {
          kind: "destination",
          description: destination.description,
          action: { label: destination.label, href: "#" },
          ...(destination.summary ? { summary: destination.summary } : {}),
        }
      : {
          kind: "siteDetails",
          ...(onlineBlocked ? { onlineBlocked } : {}),
          story: {
            value: story,
            onChange: (value) => {
              setStory(value);
              if (storySave.kind !== "pending") setStorySave({ kind: "idle" });
            },
            canSave: story.trim() !== savedStory,
            onSave: () => {
              setSavedStory(story.trim());
              setStorySave({ kind: "accepted", detail: "Site story saved." });
            },
            save: storySave,
            consent: storyConsent,
            onConsentChange: (granted) => {
              setStoryConsent(granted);
              setStoryConsentState({
                kind: "accepted",
                detail: granted ? "Site Story reuse recorded." : "Site Story reuse revoked.",
              });
            },
            consentState: storyConsentState,
          },
          form: {
            draft: details,
            onDraftChange: (draft) => {
              setDetailsDraft(draft);
              if (command.kind !== "pending") setCommand({ kind: "idle" });
            },
            errors,
            dirty: JSON.stringify(details) !== JSON.stringify(saved),
            command,
            onSubmit: () => {
              setCommand({ kind: "pending" });
              window.setTimeout(() => {
                setSaved(details);
                setCommand({ kind: "accepted", detail: "Site details saved." });
              }, 300);
            },
          },
        };
    return {
      mode: "forms",
      frameId,
      siteName: "Harbor Learning",
      sections: formSectionRows,
      onSectionChange: setFormCurrent,
      onModeChange,
      ...(assistantAvailable === undefined ? {} : { assistantAvailable }),
      section: {
        title: formSectionRows.find((row) => row.id === formCurrent)!.title,
        purpose:
          destination?.purpose ?? "Tell families and learners where you meet, who you serve and how to reach you.",
      },
      setup,
      overview: { label: "Launch overview", href: overviewHref },
    };
  }

  return {
    mode: "assistant",
    onModeChange,
    frameId,
    siteName: "Harbor Learning",
    sections,
    onSectionChange: (id) => {
      setCurrent(id);
      setDraft("");
    },
    section: { title: sections.find((row) => row.id === current)!.title, ...sectionCopy },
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
