import { useState } from "react";
import {
  Button,
  CompletionPolicyPage,
  OfferingCatalogPage,
  type CompletionPolicyAdoptionDraft,
  type CompletionPolicyDraft,
  type OfferingCatalogProgram,
  type OfferingCatalogVersion,
  type OfferingPublicationDraft,
  type PageCommandState,
} from "@becomuna/brentwood";
import {
  readLearningAdministrationState,
  writeLearningAdministrationState,
  type LearningAdministrationState,
} from "./learning-administration-state";
import { referenceOfferings } from "./reference-offerings";
import { organizationPath, routes, type resolveRoute } from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

/** The frame id of every page here, the shell's skip-link target. */
const frameId = "main-content";
/** Rows per cursor page, small enough that the fictional catalog pages. */
const pageSize = 5;

/**
 * The programs-and-offerings catalog and completion policies, rendered by their canonical Brentwood exports with
 * browser-local fictional state. Publication and adoption are recorded only in this browser.
 */
export function ownsLearningAdministrationRoute(route: Route) {
  return route.kind === "offeringCatalog" || route.kind === "completionPolicies";
}

export function renderLearningAdministrationRoute({
  route,
  state,
  epoch,
}: {
  route: Route;
  state: PilotState;
  epoch: number;
}) {
  if (route.kind === "offeringCatalog") return <OfferingCatalogRoute key={epoch} state={state} />;
  return <CompletionPoliciesRoute key={epoch} />;
}

function useLearningAdministration() {
  const [value, setValue] = useState(readLearningAdministrationState);
  const save = (next: LearningAdministrationState) => {
    setValue(next);
    return writeLearningAdministrationState(next);
  };
  return [value, save] as const;
}

const storageFailure = " This browser could not save it; it is kept until you leave this page.";

const emptyOffering: OfferingPublicationDraft = {
  operationId: "community-operation",
  programTitle: "",
  offeringTitle: "",
  description: "",
  revision: "1",
  creditEligible: false,
};

function OfferingCatalogRoute({ state }: { state: PilotState }) {
  const [local, save] = useLearningAdministration();
  const [draft, setDraft] = useState(emptyOffering);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [programPage, setProgramPage] = useState(0);
  const [offeringPage, setOfferingPage] = useState(0);
  const published = [...local.offerings].reverse();
  const offerings = referenceOfferings(state);
  const programs: OfferingCatalogProgram[] = [
    ...published.map((item) => ({
      id: "program-" + item.id,
      title: item.programTitle,
      status: "published",
      publisher: "Community Learning Network",
      publisherHref: "#" + organizationPath("community"),
    })),
    ...[...new Set(offerings.map((item) => item.organization))].map((organization) => ({
      id: "program-" + organization,
      title: organization + " programs",
      status: "published",
      publisher: organization,
    })),
  ];
  const versions: OfferingCatalogVersion[] = [
    ...published.map((item) => ({
      id: item.id,
      title: item.offeringTitle,
      revision: "r" + item.revision,
      versionState: "published",
      participation: item.creditEligible ? "Credit eligible" : "Noncredit",
      program: item.programTitle,
      deployHref: "#" + routes.catalog.path,
      pricesUnavailable: "No prices published",
    })),
    ...offerings.map((item) => ({
      id: item.id,
      title: item.title,
      revision: "r" + (item.curriculumVersion ?? 1),
      versionState: "published",
      participation: item.admission === "guardian" ? "Credit eligible" : "Noncredit",
      program: item.organization + " programs",
      deployHref: "#" + routes.catalog.path,
      ...(item.id === "demo-technology"
        ? { pricesHref: "#" + routes.offeringPrices.path }
        : { pricesUnavailable: "No prices published" }),
    })),
  ];
  const window = <T,>(rows: readonly T[], page: number, setPage: (page: number) => void) => ({
    state: { kind: "ready" } as const,
    rows: rows.slice(page * pageSize, (page + 1) * pageSize),
    hasNext: (page + 1) * pageSize < rows.length,
    hasPrevious: page > 0,
    onFirst: () => setPage(0),
    onNext: () => setPage(page + 1),
  });
  return (
    <OfferingCatalogPage
      frameId={frameId}
      actions={
        <Button type="button" variant="secondary" onClick={() => setCommand({ kind: "idle" })}>
          Refresh
        </Button>
      }
      programs={window(programs, programPage, setProgramPage)}
      offerings={window(versions, offeringPage, setOfferingPage)}
      publication={{
        draft,
        onDraftChange: (next) => {
          setDraft(next);
          if (command.kind !== "pending") setCommand({ kind: "idle" });
        },
        command,
        onPublish: () => {
          const saved = save({
            ...local,
            offerings: [
              ...local.offerings,
              {
                id: "offering-" + (local.offerings.length + 1),
                programTitle: draft.programTitle.trim(),
                offeringTitle: draft.offeringTitle.trim(),
                revision: Number(draft.revision),
                creditEligible: draft.creditEligible,
              },
            ],
          });
          setDraft(emptyOffering);
          setProgramPage(0);
          setOfferingPage(0);
          setCommand({
            kind: "accepted",
            detail: draft.offeringTitle.trim() + " published." + (saved ? "" : storageFailure),
          });
        },
      }}
    />
  );
}

const emptyPolicy: CompletionPolicyDraft = {
  ownerId: "community",
  code: "",
  revision: "1",
  requiresCourseCompletion: false,
  requiresVerifiedTime: false,
  minimumVerifiedMinutes: "",
  rules: "{}",
};
const emptyAdoption: CompletionPolicyAdoptionDraft = { classId: "", policyId: "", validFrom: "" };

function CompletionPoliciesRoute() {
  const [local, save] = useLearningAdministration();
  const [policy, setPolicy] = useState(emptyPolicy);
  const [published, setPublished] = useState<PageCommandState>({ kind: "idle" });
  const [adoption, setAdoption] = useState(emptyAdoption);
  const [adopted, setAdopted] = useState<PageCommandState>({ kind: "idle" });
  return (
    <CompletionPolicyPage
      frameId={frameId}
      publication={{
        draft: policy,
        onDraftChange: (next) => {
          setPolicy(next);
          setPublished({ kind: "idle" });
        },
        command: published,
        onSubmit: () => {
          const code = policy.code.trim();
          const revision = Number(policy.revision);
          if (local.policies.some((item) => item.code === code && item.revision === revision)) {
            setPublished({
              kind: "failed",
              detail: "Changes were not saved. Revision " + revision + " of " + code + " is already published.",
            });
            return;
          }
          const id = "policy-" + (local.policies.length + 1);
          const saved = save({ ...local, policies: [...local.policies, { id, code, revision }] });
          setPolicy(emptyPolicy);
          setPublished({
            kind: "accepted",
            detail: "Completion policy " + code + " published as " + id + "." + (saved ? "" : storageFailure),
          });
        },
      }}
      adoption={{
        draft: adoption,
        onDraftChange: (next) => {
          setAdoption(next);
          setAdopted({ kind: "idle" });
        },
        command: adopted,
        onSubmit: () => {
          const policyId = adoption.policyId.trim();
          if (!local.policies.some((item) => item.id === policyId)) {
            setAdopted({
              kind: "failed",
              detail: "Changes were not saved. No published policy has the ID " + policyId + ".",
            });
            return;
          }
          const saved = save({
            ...local,
            adoptions: [
              ...local.adoptions,
              { classId: adoption.classId.trim(), policyId, validFrom: adoption.validFrom },
            ],
          });
          setAdoption(emptyAdoption);
          setAdopted({
            kind: "accepted",
            detail: policyId + " adopted for " + adoption.classId.trim() + "." + (saved ? "" : storageFailure),
          });
        },
      }}
    />
  );
}
