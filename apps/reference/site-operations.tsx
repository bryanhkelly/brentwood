import { useState } from "react";
import {
  ConnectedWorkflowsPage,
  EnrichmentProgramsPage,
  FieldTripsPage,
  ManagedGoLinksPage,
  SchoolYearSetupPage,
  Select,
  type ManagedGoLinkAction,
  type ManagedGoLinkDraft,
  type PageCommandState,
} from "@becomuna/brentwood";
import { fieldTripConsentLabel } from "./field-trip-state";
import { routes } from "./routes";
import { SchoolYearSetup } from "./school-year-setup";
import { defaultSchoolYear, schoolDateLabel } from "./school-year-state";
import type { PilotState } from "./state";

type Kind = "fieldTrips" | "schoolYears" | "goLinks" | "enrichment" | "workflows";
type Props = {
  kind: Kind;
  setup?: boolean;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
};

export function SiteOperations({ kind, setup, state, update, go }: Props) {
  const site = "Community Learning Center · synthetic scenario";
  const published = state.website.published !== null;
  switch (kind) {
    case "fieldTrips":
      return (
        <FieldTripsPage
          site={site}
          destination="Community science museum"
          approved={state.tripApproved}
          consent={fieldTripConsentLabel(state)}
          onApprove={() => update({ ...state, tripApproved: true })}
        />
      );
    case "schoolYears": {
      if (setup) return <SchoolYearSetup state={state} update={update} go={go} />;
      const plan = state.schoolYearPlan ?? defaultSchoolYear;
      return (
        <SchoolYearSetupPage
          site={site}
          year={plan.year}
          firstDay={schoolDateLabel(plan.firstDay)}
          lastDay={schoolDateLabel(plan.lastDay)}
          confirmed={state.schoolYearConfirmed}
          onConfirm={() => go(routes.schoolYears.path + "/setup")}
          onEdit={() => go(routes.schoolYears.path + "/setup")}
        />
      );
    }
    case "goLinks":
      return <GoLinkDirectory state={state} update={update} />;
    case "enrichment":
      return (
        <EnrichmentProgramsPage
          site={site}
          season="Summer 2027"
          offering="Digital skills enrichment"
          reviewed={state.enrichmentReviewed}
          onReview={() => update({ ...state, enrichmentReviewed: true })}
        />
      );
    default:
      return (
        <ConnectedWorkflowsPage
          site={site}
          published={published}
          enrollmentOpen={state.launch.enrollment}
          careStatus={state.careStatus}
          completionConfirmed={state.completionAwarded}
          onLaunch={() => go(routes.launch.path)}
          onSupport={() => go(routes.studentServices.path)}
          onCompletion={() => go(routes.completion.path)}
        />
      );
  }
}

type LinkState = "active" | "paused" | "revoked";
type LocalLink = {
  id: string;
  title: string;
  code: string;
  kind: "site" | "class";
  state: LinkState;
  expiresAt: string;
};

const linkStateLabels: Record<LinkState, string> = { active: "Active", paused: "Paused", revoked: "Revoked" };
const linkActions = (state: LinkState): ManagedGoLinkAction[] =>
  state === "active" ? ["pause", "revoke"] : state === "paused" ? ["resume", "revoke"] : [];
const emptyLinkDraft: ManagedGoLinkDraft = {
  code: "",
  title: "",
  kind: "site",
  siteId: "center",
  classId: "digital",
  startsAt: "2026-12-07T09:00",
  expiresAt: "",
};
const codePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * The community organization's managed Go Links. The site link follows the persisted website link
 * (`goLinkActive`); links created here live for the visit, as the reference keeps no link registry.
 */
function GoLinkDirectory({ state, update }: { state: PilotState; update: (next: PilotState) => void }) {
  const published = state.website.published !== null;
  const [created, setCreated] = useState<LocalLink[]>([]);
  const [siteRevoked, setSiteRevoked] = useState(false);
  const [query, setQuery] = useState("");
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [draft, setDraft] = useState(emptyLinkDraft);
  const [createCommand, setCreateCommand] = useState<PageCommandState>({ kind: "idle" });
  const siteLink: LocalLink = {
    id: "community-center",
    title: "Community Learning Center",
    code: "community-center",
    kind: "site",
    state: siteRevoked ? "revoked" : published && state.goLinkActive ? "active" : "paused",
    expiresAt: "",
  };
  const links = [siteLink, ...created];
  const needle = query.trim().toLowerCase();
  const shown = links.filter((link) => !needle || (link.code + " " + link.title).toLowerCase().includes(needle));
  const code = draft.code.trim();
  const errors: Partial<Record<keyof ManagedGoLinkDraft, string>> = {
    ...(!codePattern.test(code) || code.length < 6 || code.length > 80
      ? { code: "Use 6–80 lowercase letters, numbers and single hyphens." }
      : links.some((link) => link.code === code)
        ? { code: "That code is already in use." }
        : {}),
    ...(draft.title.trim() ? {} : { title: "Enter a title." }),
    ...(draft.startsAt ? {} : { startsAt: "Choose when the link opens." }),
    ...(draft.expiresAt && draft.expiresAt <= draft.startsAt ? { expiresAt: "Close the link after it opens." } : {}),
  };
  const change = (id: string, action: ManagedGoLinkAction) => {
    const next: LinkState = action === "pause" ? "paused" : action === "resume" ? "active" : "revoked";
    if (id === siteLink.id) {
      if (next === "active" && !published) {
        setCommand({ kind: "failed", detail: "The link was not changed. Publish the site website first." });
        return;
      }
      if (next === "revoked") setSiteRevoked(true);
      update({ ...state, goLinkActive: next === "active" });
    } else {
      setCreated((current) => current.map((link) => (link.id === id ? { ...link, state: next } : link)));
    }
    setCommand({
      kind: "accepted",
      detail: linkStateLabels[next] + ": " + (links.find((l) => l.id === id)?.title ?? ""),
    });
  };
  return (
    <ManagedGoLinksPage
      frameId="main-content"
      directory={{
        organizationSettingsHref: "#" + routes.settings.path,
        canManage: true,
        query,
        onQueryChange: setQuery,
        links: { kind: "ready", isEmpty: shown.length === 0 },
        items: shown.map((link) => ({
          id: link.id,
          title: link.title,
          code: link.code,
          href: "#" + (link.kind === "site" ? routes.websitePreview.path : routes.classRecord.path),
          target:
            link.kind === "site"
              ? { label: "Site", href: "#" + routes.site.path }
              : { label: "Class", href: "#" + routes.classRecord.path },
          state: linkStateLabels[link.state],
          window: "Dec 7, 2026 · 9:00 AM to " + (link.expiresAt ? link.expiresAt.replace("T", " ") : "no end"),
          actions: linkActions(link.state),
        })),
        onAction: change,
        command,
        createForm: {
          draft,
          onDraftChange: (next) => {
            setDraft(next);
            setCreateCommand({ kind: "idle" });
          },
          errors,
          dirty: JSON.stringify(draft) !== JSON.stringify(emptyLinkDraft),
          command: createCommand,
          onSubmit: () => {
            setCreated((current) => [
              ...current,
              {
                id: code,
                title: draft.title.trim(),
                code,
                kind: draft.kind === "class" ? "class" : "site",
                state: "active",
                expiresAt: draft.expiresAt,
              },
            ]);
            setDraft(emptyLinkDraft);
            setCreateCommand({ kind: "accepted", detail: "Go Link created." });
          },
          controls: {
            siteId: (
              <Select value={draft.siteId} onChange={(event) => setDraft({ ...draft, siteId: event.target.value })}>
                <option value="center">Community Learning Center</option>
              </Select>
            ),
            classId: (
              <Select value={draft.classId} onChange={(event) => setDraft({ ...draft, classId: event.target.value })}>
                <option value="digital">AI &amp; Digital Skills</option>
              </Select>
            ),
          },
        },
      }}
    />
  );
}
