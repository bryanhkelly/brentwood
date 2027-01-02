import { reportReferenceAction } from "./reference-activity";
import { executeObservedCommand } from "./observed-command";
import { useState, type ComponentProps, type ReactNode } from "react";
import {
  Button,
  ClassroomDisplayPage,
  CredentialWalletPage,
  DiscoveryCollection,
  DiscoveryDetailPage,
  DiscoveryPage,
  FacilitatorSessionPage,
  FamilyPage,
  Field,
  LearnerReportCardsPage,
  Link,
  DirectoryTable,
  Notice,
  NotFoundPage,
  Panel,
  ProfessionalProfilePage,
  Select,
  Stack,
  StudyGroupProfilePage,
  Typography,
  type ClassroomConnectionState,
  type ClassroomPromptComposer,
  type ClassroomPromptDraft,
  type DevicePairingPanel,
  type DiscoveryDetailApplication,
  type DiscoveryDetailPurchaseState,
  type FamilyGuardianAuthority,
  type LearnerCredentialRecord,
  type PageCommandState,
  type PairingCodePanel,
  type PairingCommandState,
  type PairingOffer,
  type PlaybackCommandState,
  type PlaybackObservation,
  type PresentationDisplayState,
  type ProfessionalProfileDraft,
  type SharedPlaybackControls,
} from "@becomuna/brentwood";
import { exampleClassArtwork, examplePortrait } from "../../src/reference/fixtures/example-record-images";
import { DiscussionExample } from "../../src/reference/fixtures/discussion-example";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { academicRecordRows } from "./academic-state";
import { ClassroomEvidencePanel } from "./classroom-evidence-panel";
import { useReferenceCollectionView } from "./collection-view";
import { LearningOfferingCard } from "./community-cards";
import { demoRegistrationPath, toggleSavedLearning, type DemoOffering } from "./ecosystem-state";
import { enrollmentOperations } from "./enrollment-operations";
import { familyStudentEvidence } from "./family-state";
import { LearningActions } from "./learning-discovery";
import { workspacePersona, type Persona, type Workspace } from "./persona";
import { credentialInForce, visibleCredentialRecords } from "./record-access";
import { navigate } from "./reference-navigation";
import { referenceOfferings } from "./reference-offerings";
import { MeetingRoomRoute } from "./meeting-room";
import { DocumentsRoute, WorkQueueRoute } from "./everyday-pages";
import { calendarPath, classPath, discoveryDetailPath, learnerRecordPath, routes, type resolveRoute } from "./routes";
import {
  readSharedPagesState,
  recordPurchase,
  requestStudyGroup,
  revokeAuthority,
  writeSharedPagesState,
  type SharedPagesState,
} from "./shared-pages-state";
import { publishEducatorProfile, publishProfile, saveEducatorProfile, saveProfile, type PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;
type ClassroomProjection = PilotState["classroom"];

/** The frame id of every shared product page, the shell's skip-link target. */
const frameId = "main-content";

/**
 * Shared product pages rendered by their canonical Brentwood exports: dependent context, report cards and
 * credentials, discovery and opportunity detail, messages, professional profile, study group and the
 * facilitator session. The classroom display has no workspace shell and is rendered by `ClassroomDisplayRoute`.
 */
export function ownsSharedPageRoute(route: Route) {
  return (
    route.kind === "familyContext" ||
    ((route.kind === "reportCards" || route.kind === "credentials") && "awards" in route) ||
    route.kind === "documents" ||
    route.kind === "meetingRoom" ||
    route.kind === "workQueue" ||
    route.kind === "discovery" ||
    route.kind === "discoveryDetail" ||
    route.kind === "messages" ||
    route.kind === "professional" ||
    route.kind === "educatorProfile" ||
    route.kind === "studyGroup" ||
    route.kind === "session"
  );
}

type SharedPageProps = {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  epoch: number;
  activeRole: Persona;
  dataKey: Workspace;
  name: string;
  updateClassroomProjection: (classroom: ClassroomProjection) => void;
  /** The application's inbox; rendered only for the messages route. */
  inbox: () => ReactNode;
};

export function renderSharedPageRoute(props: SharedPageProps) {
  const { route, state, update, epoch, activeRole, dataKey } = props;
  if (route.kind === "familyContext") return <DependentContextRoute key={epoch} state={state} name={props.name} />;
  if (route.kind === "reportCards")
    return <ReportCardsRoute state={state} family={"family" in route} activeRole={activeRole} name={props.name} />;
  if (route.kind === "credentials")
    return <CredentialsRoute key={epoch} state={state} family={"family" in route} dataKey={dataKey} />;
  if (route.kind === "documents") return <DocumentsRoute key={epoch} />;
  if (route.kind === "meetingRoom") return <MeetingRoomRoute key={epoch} name={props.name} />;
  if (route.kind === "workQueue") return <WorkQueueRoute />;
  if (route.kind === "discovery")
    return <DiscoveryRoute key={epoch} state={state} update={update} activeRole={activeRole} />;
  if (route.kind === "discoveryDetail")
    return (
      <DiscoveryDetailRoute
        key={route.deploymentId + epoch}
        id={route.deploymentId}
        state={state}
        update={update}
        activeRole={activeRole}
      />
    );
  if (route.kind === "messages") return props.inbox();
  if (route.kind === "professional" || route.kind === "educatorProfile")
    return (
      <ProfessionalProfileRoute
        key={route.kind + epoch}
        educator={route.kind === "educatorProfile"}
        state={state}
        update={update}
      />
    );
  if (route.kind === "studyGroup")
    return <StudyGroupRoute key={epoch} state={state} activeRole={activeRole} dataKey={dataKey} />;
  if (route.kind === "session")
    return (
      <FacilitatorSessionRoute
        key={epoch}
        state={state}
        update={update}
        updateClassroomProjection={props.updateClassroomProjection}
      />
    );
  return null;
}

function useSharedPagesState() {
  const [value, setValue] = useState(readSharedPagesState);
  const [storageFailed, setStorageFailed] = useState(false);
  const save = (next: SharedPagesState) => {
    setValue(next);
    setStorageFailed(!writeSharedPagesState(next));
  };
  return [value, save, storageFailed] as const;
}

/* Dependent context (guardian.dependent-context) */

const guardianAuthorities: readonly (FamilyGuardianAuthority & { learnerId: string })[] = [
  {
    id: "authority-alex",
    learnerId: "alex",
    dependentName: "",
    state: "active",
    purpose: "academic_records, attendance, messaging",
    verifiedBy: "Community Learning Center registrar",
  },
  {
    id: "authority-jordan",
    learnerId: "jordan",
    dependentName: "",
    state: "active",
    purpose: "attendance",
    verifiedBy: "Community Learning Center registrar",
  },
  {
    id: "authority-jordan-trips",
    learnerId: "jordan",
    dependentName: "",
    state: "scheduled",
    purpose: "field_trips",
    verifiedBy: "Community Learning Center registrar",
  },
];

function DependentContextRoute({ state, name }: { state: PilotState; name: string }) {
  const [pages, savePages, storageFailed] = useSharedPagesState();
  const [revocation, setRevocation] = useState<PageCommandState>({ kind: "idle" });
  const evidence = familyStudentEvidence(state);
  const learnerName = (id: string) => evidence.find((student) => student.id === id)?.name ?? "Child";
  const authorityItems = guardianAuthorities
    .filter((item) => evidence.some((student) => student.id === item.learnerId))
    .map((item) => ({
      ...item,
      dependentName: learnerName(item.learnerId),
      state: pages.revokedAuthorities.includes(item.id) ? ("expired" as const) : item.state,
    }));
  // Authority is re-evaluated after revocation: a dependent without active authority leaves the context.
  const authorized = evidence.filter((student) =>
    authorityItems.some((item) => item.learnerId === student.id && item.state === "active"),
  );
  const [learner, setLearner] = useState<string>(authorized[0]?.id ?? "");
  const [classId, setClassId] = useState(pilotClass.id);
  const [shown, setShown] = useState<{ learner: string; classId: string }>();
  const selected = authorized.find((student) => student.id === shown?.learner);
  return (
    <FamilyPage
      frameId={frameId}
      actorName={name.split(" ")[0]}
      dependents={{ kind: "ready" }}
      dependentItems={authorized.map((student) => ({
        id: "dependent-" + student.id,
        name: student.name,
        personId: "person-" + student.id,
        interval: "Sep 1, 2026 - Open ended",
      }))}
      authorities={{ kind: "ready" }}
      authorityItems={authorityItems}
      revocation={revocation}
      onRevoke={(id) => {
        savePages(revokeAuthority(pages, id));
        const item = authorityItems.find((row) => row.id === id);
        setRevocation({
          kind: "accepted",
          detail:
            "Your permissions for " +
            (item?.dependentName ?? "the dependent") +
            " revoked." +
            (storageFailed ? " Browser storage is unavailable; the change lasts until you leave." : ""),
        });
        if (item && learner === item.learnerId) setLearner("");
        if (item && shown?.learner === item.learnerId) setShown(undefined);
      }}
      placements={{ kind: "ready" }}
      placementItems={authorized.map((student) => ({
        id: "placement-" + student.id,
        gradesHref: "#" + routes.familyMembers.path + "?learner=" + student.id,
        studyGroupsHref: "#" + routes.guardianGroups.path,
        messagesHref: "#" + routes.messages.path,
        state: "active",
        creditMode: "noncredit · " + pilotClass.title,
      }))}
      links={{
        supportHref: "#" + routes.studentCare.path,
        attendanceHref: "#" + routes.familyRecords.path,
        recordsHref: "#" + learnerRecordPath("records", undefined, true),
        reportCardsHref: "#" + learnerRecordPath("reportCards", undefined, true),
        credentialsHref: "#" + routes.familyCredentials.path,
        calendarHref: "#" + calendarPath(undefined, undefined, "family"),
        conferencesHref: "#" + routes.conferences.path,
        notificationsHref: "#" + routes.notifications.path,
        discoverHref: "#" + discoveryDetailPath("demo-after-school"),
      }}
      notifications={
        <Panel title="Notifications" description="Marking as read does not mean it was sent outside the app.">
          <Stack gap="compact">
            <Typography as="p">
              {evidence.some((student) => student.results.length)
                ? "Released assignment results are available for your family."
                : "No new released results for your family."}
            </Typography>
            <Link href={"#" + routes.notifications.path}>Open notifications</Link>
          </Stack>
        </Panel>
      }
      releasedResultsForm={
        <Stack>
          <Field label="Learner" required>
            <Select value={learner} onChange={(event) => setLearner(event.target.value)}>
              <option value="">Choose a learner</option>
              {authorized.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Class" description="Or open Grades from a class under Enrollment placements." required>
            <Select value={classId} onChange={(event) => setClassId(event.target.value)}>
              <option value={pilotClass.id}>{pilotClass.title}</option>
            </Select>
          </Field>
          <div>
            <Button disabled={!learner} onClick={() => setShown({ learner, classId })}>
              Read released results
            </Button>
          </div>
          {selected &&
            (selected.results.length ? (
              <Stack gap="compact" role="list" aria-label={"Released results for " + selected.name}>
                {selected.results.map((result) => (
                  <Typography as="p" key={result.id} role="listitem">
                    {result.title}: {result.points} of {result.max} points
                  </Typography>
                ))}
              </Stack>
            ) : (
              <Notice tone="info">No released results for {selected.name} in this Class yet.</Notice>
            ))}
        </Stack>
      }
    />
  );
}

/* Report cards and credentials (learner.awards) */

function ReportCardsRoute({
  state,
  family,
  activeRole,
  name,
}: {
  state: PilotState;
  family: boolean;
  activeRole: Persona;
  name: string;
}) {
  const allowed = activeRole === "dashboard" || activeRole === "family";
  const reports = state.academicRecord.reports;
  const current = reports.at(-1);
  const issued = academicRecordRows(state.academicRecord, "reportCards");
  const documentHref = (id: string) => "#" + learnerRecordPath("reportCards", id, family);
  const latest = issued.at(-1);
  const previous = issued.at(-2);
  return (
    <LearnerReportCardsPage
      frameId={frameId}
      learnerName={family ? "Alex Morgan" : name}
      workspaceHref={"#" + (family ? routes.family.path : routes.learning.path)}
      contextSelected={allowed}
      grades={{ kind: "ready" }}
      periods={
        current
          ? [
              {
                id: "secondary-december-2026",
                title: "2026-2027 · Fall term · December 2026",
                issuerName: "Secondary Academy",
                grades: [
                  {
                    id: current.id,
                    classTitle: "Academic planning",
                    classHref: "#" + classPath("demo-secondary"),
                    checkpointTitle: "Report card grade",
                    grade: current.result + "% · " + current.credits + " example credits",
                    checkpointKind: "grading_period",
                    finalized: "December 2026",
                    corrected: reports.length > 1,
                    ...(latest ? { documentHref: documentHref(latest.id) } : {}),
                    ...(previous ? { correctedHref: documentHref(previous.id) } : {}),
                  },
                ],
              },
            ]
          : []
      }
      documents={issued.map((row) => ({ ...row, href: documentHref(row.id) }))}
    />
  );
}

const credentialKinds = ["digital_badge", "participation_certificate", "completion_certificate"] as const;

function downloadArtifact(record: LearnerCredentialRecord) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><rect width="480" height="320" fill="#f4f1ea"/>' +
    '<text x="24" y="60" font-size="22">Fictional reference credential</text><text x="24" y="120" font-size="28">' +
    record.title.replace(/[<&>]/g, "") +
    '</text><text x="24" y="170" font-size="18">' +
    record.issuerName.replace(/[<&>]/g, "") +
    " · Issued " +
    record.issued.replace(/[<&>]/g, "") +
    "</text></svg>";
  const pdfText = ("Fictional reference credential: " + record.title + " - " + record.issuerName).replace(
    /[()\\]/g,
    "",
  );
  const stream = "BT /F1 14 Tf 40 760 Td (" + pdfText + ") Tj ET";
  const pdf =
    "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n" +
    "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n" +
    "4 0 obj<</Length " +
    stream.length +
    ">>stream\n" +
    stream +
    "\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n";
  const badge = record.kind === "digital_badge";
  const blob = new Blob([badge ? svg : pdf], { type: badge ? "image/svg+xml" : "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = record.id + (badge ? ".svg" : ".pdf");
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function CredentialsRoute({ state, family, dataKey }: { state: PilotState; family: boolean; dataKey: Workspace }) {
  const [download, setDownload] = useState<PageCommandState>({ kind: "idle" });
  const owner = family ? "family" : dataKey;
  const items: LearnerCredentialRecord[] = visibleCredentialRecords(state, owner).map((row) => {
    const current = credentialInForce(row) && row.status.label !== "Superseded";
    return {
      id: row.id,
      title: row.title,
      kind: credentialKinds.find((kind) => kind === row.kind) ?? "completion_certificate",
      statusLabel: row.status.label,
      current,
      issuerName: row.issuer ?? "Community Learning Network",
      classTitle: row.detail ?? "Learning experience unavailable",
      issued: row.period,
      ...(row.status.label === "Revoked" ? { revoked: row.period } : {}),
      replacement: false,
      motif: row.motif,
      href: "#" + learnerRecordPath("credentials", row.id),
    };
  });
  return (
    <CredentialWalletPage
      frameId={frameId}
      family={family}
      workspaceHref={"#" + (family ? routes.family.path : routes.learning.path)}
      contextSelected={!family || workspacePersona(dataKey) === "family"}
      credentials={{ kind: "ready" }}
      items={items}
      download={download}
      onDownload={(id) => {
        reportReferenceAction("credential.download");
        const record = items.find((item) => item.id === id);
        if (!record?.current) {
          setDownload({ kind: "failed", detail: "Only current credentials can be downloaded." });
          return;
        }
        try {
          downloadArtifact(record);
          setDownload({
            kind: "accepted",
            detail: record.title + " downloaded. This is a fictional reference artifact.",
          });
        } catch {
          setDownload({ kind: "failed", detail: "The browser could not save the credential artifact." });
        }
      }}
    />
  );
}

/* Discover and learning opportunity (shared.discovery, shared.discovery-detail) */

function pilotOffering(): DemoOffering {
  return {
    id: pilotClass.id,
    title: pilotClass.title,
    description: pilotClass.description,
    organization: "Community Learning Network",
    site: "Community Learning Center",
    delivery: pilotClass.delivery,
    capacity: 0,
    admission: "direct",
    lessons: pilotLessons.map((lesson) => lesson.title),
  };
}

function discoveryOfferings(state: PilotState) {
  return [pilotOffering(), ...referenceOfferings(state)];
}

const admissionLabels: Record<DemoOffering["admission"], string> = {
  direct: "Direct registration",
  guardian: "Guardian consent",
  application: "Admission application",
};

function DiscoveryRoute({
  state,
  update,
  activeRole,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  activeRole: Persona;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ delivery: "", admission: "" });
  const [sort, setSort] = useState("relevance");
  const [view, setView] = useReferenceCollectionView("discover");
  const offerings = discoveryOfferings(state);
  const deliveries = Array.from(new Set(offerings.map((offering) => offering.delivery))).sort();
  const visible = offerings
    .filter(
      (offering) =>
        [offering.title, offering.description, offering.organization, offering.site, offering.delivery]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()) &&
        (!filters.delivery || offering.delivery === filters.delivery) &&
        (!filters.admission || offering.admission === filters.admission),
    )
    .sort((a, b) => (sort === "title" ? a.title.localeCompare(b.title) : 0));
  const saved = state.savedLearning?.dashboard ?? [];
  const focused = !!query.trim() || !!filters.delivery || !!filters.admission;
  const clear = () => {
    setQuery("");
    setFilters({ delivery: "", admission: "" });
  };
  return (
    <DiscoveryPage
      title="Discover"
      subtitle="Explore available learning opportunities."
      focused={focused}
      browse={
        <Notice tone="info">
          Open an opportunity to see its Classes, purchase access or apply. Showing interest does not enroll you.
        </Notice>
      }
    >
      <DiscoveryCollection
        title="Learning opportunities"
        view={{
          value: view,
          onValueChange: setView,
          list: (
            <DirectoryTable
              label="Learning opportunities"
              caption={visible.length + " learning " + (visible.length === 1 ? "opportunity" : "opportunities")}
              rows={visible}
              rowKey={(row) => row.id}
              rowLabel={(row) => row.title}
              columns={[
                {
                  id: "title",
                  title: "Opportunity",
                  render: (row) => (
                    <Link variant="entity" href={"#" + discoveryDetailPath(row.id)}>
                      {row.title}
                    </Link>
                  ),
                },
                { id: "provider", title: "Provider", render: (row) => row.organization },
                { id: "admission", title: "Admission", render: (row) => admissionLabels[row.admission] },
                { id: "delivery", title: "Delivery", render: (row) => row.delivery },
                { id: "price", title: "Price", render: () => "Free" },
                { id: "site", title: "Location", render: (row) => row.site },
              ]}
              rowActionsPresentation="menu"
              rowActions={[
                {
                  id: "open",
                  label: "View opportunity",
                  allowed: () => true,
                  onClick: (row) => navigate(discoveryDetailPath(row.id)),
                },
              ]}
            />
          ),
        }}
        search={{
          query,
          onQueryChange: setQuery,
          searchLabel: "Find a class",
          searchPlaceholder: "Class, topic or institution",
          filters: [
            {
              id: "delivery",
              label: "Delivery",
              value: filters.delivery ?? "",
              allLabel: "Any delivery",
              options: deliveries.map((value) => ({ value, label: value })),
            },
            {
              id: "admission",
              label: "Admission",
              value: filters.admission ?? "",
              allLabel: "Any admission",
              options: (Object.keys(admissionLabels) as DemoOffering["admission"][]).map((value) => ({
                value,
                label: admissionLabels[value],
              })),
            },
          ],
          onFilterChange: (id, value) => setFilters({ ...filters, [id]: value }),
          sort: {
            label: "Sort",
            value: sort,
            options: [
              { value: "relevance", label: "Recommended" },
              { value: "title", label: "Title" },
            ],
            onValueChange: setSort,
          },
          resultCount: visible.length,
          resultCountLabel: (count) => count + " learning " + (count === 1 ? "opportunity" : "opportunities"),
          clearLabel: "Clear filters",
          onClear: clear,
          filtersLabel: "Filters",
          filtersDialogLabel: "Filter learning opportunities",
          showResultsLabel: (count) => "Show " + count + " results",
        }}
        empty={<Typography tone="muted">No matching learning opportunities.</Typography>}
      >
        {visible.map((offering) => {
          const isPilot = offering.id === pilotClass.id;
          const registered = !isPilot && Object.hasOwn(state.ecosystem, offering.id);
          const label = registered
            ? "Enrolled"
            : offering.admission === "application" && state.academicAdmissions[offering.id] === "submitted"
              ? "Awaiting institutional review"
              : admissionLabels[offering.admission];
          return (
            <LearningOfferingCard
              key={offering.id}
              offering={offering}
              href={"#" + discoveryDetailPath(offering.id)}
              status={{ label, tone: registered ? "success" : "info" }}
              headerActions={
                activeRole === "dashboard" ? (
                  <LearningActions
                    id={offering.id}
                    offering={offering}
                    saved={saved.includes(offering.id)}
                    onToggle={(id) =>
                      update({
                        ...state,
                        savedLearning: toggleSavedLearning(state.savedLearning ?? {}, "dashboard", id, offerings),
                      })
                    }
                    iconOnly
                    showDetails={false}
                  />
                ) : undefined
              }
              actions={
                <Button variant="outline" onClick={() => navigate(discoveryDetailPath(offering.id))}>
                  View opportunity
                </Button>
              }
            />
          );
        })}
      </DiscoveryCollection>
    </DiscoveryPage>
  );
}

function DiscoveryDetailRoute({
  id,
  state,
  update,
  activeRole,
}: {
  id: string;
  state: PilotState;
  update: (next: PilotState) => void;
  activeRole: Persona;
}) {
  const [pages, savePages] = useSharedPagesState();
  const [beneficiary, setBeneficiary] = useState("");
  const [applicant, setApplicant] = useState("");
  const [submission, setSubmission] = useState<PageCommandState>({ kind: "idle" });
  const offering = discoveryOfferings(state).find((item) => item.id === id);
  const guardian = activeRole === "family";
  if (!offering)
    return (
      <NotFoundPage
        title="Learning opportunity unavailable"
        message="This learning opportunity is not part of the current reference scenario."
        onReturn={() => navigate(routes.discovery.path)}
      />
    );
  const isPilot = offering.id === pilotClass.id;
  const registered = !isPilot && Object.hasOwn(state.ecosystem, offering.id);
  const open = isPilot ? state.launch.enrollment : offering.registrationOpen !== false;
  const dependents = familyStudentEvidence(state).map((student) => ({ value: student.id, label: student.name }));
  const paid = !!offering.national;
  const priceLabel = paid ? "$45.00" : "Free";
  const purchased = Object.hasOwn(pages.purchases, offering.id);
  const purchaseState: DiscoveryDetailPurchaseState = purchased ? { kind: "fulfilled" } : { kind: "idle" };
  const admission = state.academicAdmissions[offering.id];
  const applications: DiscoveryDetailApplication[] = admission
    ? [
        {
          id: "application-" + offering.id,
          state: admission,
          submitted: "December 2026",
          decision: admission === "approved" ? "Admitted" : "Not decided",
          decided: admission === "approved" ? "December 2026" : "Not decided",
          offerState: admission === "approved" ? "Placement confirmed" : "No offer",
          offerExpiry: "No expiry recorded",
        },
      ]
    : [];
  const registrationPath = registered
    ? classPath(offering.id)
    : isPilot
      ? routes.registration.path
      : guardian && offering.admission === "guardian"
        ? "/family/registration/" + offering.id
        : demoRegistrationPath(offering.id);
  return (
    <DiscoveryDetailPage
      frameId={frameId}
      discoveryHref={"#" + (guardian ? routes.familyContext.path : routes.discovery.path)}
      title={offering.title}
      detail={{ kind: "ready" }}
      opportunity={{
        state: open ? "active" : "closed",
        authorization: offering.admission === "guardian" ? "Guardian consent required" : "Not required",
        creditEligible: offering.admission === "application",
        classes: [
          {
            id: offering.id,
            title: offering.title + " · " + offering.site,
            state: registered ? "enrolled" : open ? "open" : "closed",
            deliveryMode: offering.delivery,
            sessionCount: offering.lessons.length,
            capacity: offering.capacity > 0 ? offering.capacity : null,
            registrationHref: "#" + registrationPath,
          },
        ],
      }}
      purchase={{
        prices: { kind: "ready" },
        items: [{ id: "price-" + offering.id, priceLabel, free: !paid }],
        beneficiaryOptions: guardian ? dependents : [],
        beneficiary: purchased ? (pages.purchases[offering.id] ?? "") : beneficiary,
        onBeneficiaryChange: setBeneficiary,
        state: purchaseState,
        soldOut: false,
        policyLinks: [{ label: "Purchase terms", href: "#" + routes.myPurchases.path }],
        purchasesHref: "#" + routes.myPurchases.path,
        onBuy: () => savePages(recordPurchase(pages, offering.id, beneficiary)),
      }}
      admission={
        offering.admission === "application"
          ? {
              kind: "application",
              applicantOptions: guardian ? dependents : undefined,
              applicant,
              onApplicantChange: setApplicant,
              authority: "ready",
              allowed: activeRole === "dashboard" || (guardian && !!applicant),
              history: "ready",
              onRefreshHistory: () => setSubmission({ kind: "idle" }),
              applications,
              canSubmit: !admission && submission.kind !== "pending",
              submission,
              onSubmit: () => {
                const result = executeObservedCommand(
                  enrollmentOperations.submitAdmission,
                  state,
                  { offeringId: offering.id },
                  undefined,
                );
                if (result.status === "applied") {
                  update(result.state);
                  setSubmission({ kind: "accepted", detail: "Application submitted." });
                } else
                  setSubmission({
                    kind: "failed",
                    detail: result.status === "rejected" ? result.error.message : result.reason,
                  });
              },
            }
          : undefined
      }
    />
  );
}

/* Professional profile (shared.profile) */

function ProfessionalProfileRoute({
  educator,
  state,
  update,
}: {
  educator: boolean;
  state: PilotState;
  update: (next: PilotState) => void;
}) {
  const saved: ProfessionalProfileDraft = educator ? state.educatorPrivateProfile : state.privateProfile;
  const published = educator ? state.educatorPublicProfile : state.publicProfile;
  const revision = educator ? state.educatorProfileRevision : state.profileRevision;
  const [draft, setDraft] = useState(saved);
  const [tab, setTab] = useState("overview");
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  return (
    <ProfessionalProfilePage
      state={{
        kind: "ready",
        profile: {
          name: saved.displayName,
          subtitle: saved.title,
          biography: saved.biography,
          expertise: saved.expertise.split("\n"),
          status: { label: "Private version", tone: "neutral" },
        },
      }}
      draft={draft}
      onDraftChange={setDraft}
      dirty={dirty}
      onSave={() => update(educator ? saveEducatorProfile(state, { ...draft }) : saveProfile(state, { ...draft }))}
      revisionLabel={"Saved version " + revision}
      savedMessage={!dirty && revision > 1 ? "Profile version saved." : undefined}
      selectedTab={tab}
      onTabChange={setTab}
      publication={
        <Panel
          title="Profile publication"
          description={
            educator
              ? "Publish the independent educator's saved profile."
              : "Publish the saved private version to your community."
          }
        >
          <Stack>
            <Typography as="p">Published name: {published.displayName}</Typography>
            <Button
              disabled={JSON.stringify(saved) === JSON.stringify(published)}
              onClick={() => update(educator ? publishEducatorProfile(state) : publishProfile(state))}
            >
              Publish saved profile
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate(educator ? routes.publicEducator.path : "/people/teacher")}
            >
              View published profile
            </Button>
          </Stack>
        </Panel>
      }
    />
  );
}

/* Study group (shared.study-groups) */

function StudyGroupRoute({
  state,
  activeRole,
  dataKey,
}: {
  state: PilotState;
  activeRole: Persona;
  dataKey: Workspace;
}) {
  const [pages, savePages] = useSharedPagesState();
  const [tab, setTab] = useState("overview");
  const [session, setSession] = useState(false);
  const facilitator = activeRole === "teaching" || activeRole === "facilitation";
  const member = facilitator || activeRole === "dashboard";
  const awaitingGuardianPermission = activeRole === "dashboard" && !state.groupPermission;
  const requested = pages.studyGroupRequests.includes(dataKey);
  const approved = member && !awaitingGuardianPermission;
  const instructorHref = "#/people/teacher";
  return (
    <StudyGroupProfilePage
      state={{
        kind: "ready",
        record: {
          name: "Digital skills study circle",
          imageSrc: exampleClassArtwork,
          subtitle: "Peer learning · " + pilotClass.title,
          description: "Practice together, share questions, and review the weekly exercises with your facilitator.",
          status: {
            label: approved
              ? facilitator
                ? "Facilitator"
                : "Active member"
              : awaitingGuardianPermission
                ? "Guardian permission required"
                : requested
                  ? "Request pending"
                  : "Not joined",
            tone: approved ? "success" : awaitingGuardianPermission ? "attention" : "neutral",
          },
          headerMetadata: [
            {
              label: "Facilitator",
              value: (
                <Link variant="entity" href={instructorHref}>
                  Jordan Williams
                </Link>
              ),
            },
            { label: "Next meeting", value: "Dec 9 · 4:00 PM Pacific" },
          ],
          summary: [
            { id: "members", label: "Approved members", value: "8", detail: "Capacity 12" },
            ...(approved
              ? [
                  { id: "sessions", label: "Upcoming sessions", value: "2" },
                  { id: "posts", label: "Discussion posts", value: "6" },
                ]
              : []),
          ],
          facts: [
            { label: "Group type", value: "Study circle" },
            { label: "Membership", value: "Approval required" },
            { label: "Learning approach", value: "Peer practice, discussion and review" },
            { label: "Meeting cadence", value: "Weekly study sessions" },
          ],
          discussion: approved ? (
            <DiscussionExample group moderator={facilitator} instructorHref={instructorHref} />
          ) : undefined,
          resources: approved ? (
            <Panel title="Study resources">
              <Stack gap="compact">
                {pilotLessons.slice(0, 3).map((lesson) => (
                  <Typography as="p" key={lesson.id}>
                    {lesson.title} practice guide
                  </Typography>
                ))}
              </Stack>
            </Panel>
          ) : undefined,
          sessions: approved
            ? {
                rows: [
                  {
                    id: "next",
                    name: "Weekly practice",
                    starts: "Dec 9 · 4:00 PM",
                    location: "Room 2",
                    status: { label: "Scheduled", tone: "info" },
                    openAllowed: true,
                    href: "#" + calendarPath("2026-12-09"),
                  },
                  {
                    id: "review",
                    name: "Peer review",
                    starts: "Dec 16 · 4:00 PM",
                    location: "Room 2",
                    status: { label: "Scheduled", tone: "neutral" },
                  },
                ],
                onOpen: () => setSession(true),
              }
            : undefined,
          members: approved
            ? {
                rows: [
                  {
                    id: "teacher",
                    name: "Jordan Williams",
                    photoSrc: examplePortrait,
                    role: "Facilitator",
                    membership: "Approved",
                    openAllowed: true,
                    href: instructorHref,
                  },
                  { id: "learner", name: "Alex Morgan", role: "Learner", membership: "Approved" },
                ],
              }
            : undefined,
          moderation: facilitator ? (
            <Panel title="Membership review">
              <Typography as="p">
                {pages.studyGroupRequests.length
                  ? pages.studyGroupRequests.length +
                    " pending join " +
                    (pages.studyGroupRequests.length === 1 ? "request" : "requests") +
                    " from the reference learner workspaces."
                  : "No pending join requests."}
              </Typography>
            </Panel>
          ) : undefined,
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      actions={
        !approved &&
        !awaitingGuardianPermission && (
          <Button disabled={requested} onClick={() => savePages(requestStudyGroup(pages, dataKey))}>
            {requested ? "Request pending" : "Request to join"}
          </Button>
        )
      }
      overviewContent={
        awaitingGuardianPermission ? (
          <Notice tone="attention">
            A guardian must allow participation before you can join sessions, discussion and resources in this study
            circle.
          </Notice>
        ) : (
          approved && (
            <Panel title="Next study session">
              <Stack>
                <Typography as="p">Weekly practice · Dec 9 · Room 2</Typography>
                <Button variant="outline" onClick={() => setTab("sessions")}>
                  View sessions
                </Button>
              </Stack>
            </Panel>
          )
        )
      }
      rail={
        session && (
          <Panel title="Session preview">
            <Stack>
              <Typography as="p">Weekly practice · Dec 9 · 4:00 PM Pacific</Typography>
              <Button variant="outline" onClick={() => setSession(false)}>
                Close preview
              </Button>
            </Stack>
          </Panel>
        )
      }
    />
  );
}

/* Facilitator session and classroom display (instruction.session, instruction.display) */

function FacilitatorSessionRoute({
  state,
  update,
  updateClassroomProjection,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  updateClassroomProjection: (classroom: ClassroomProjection) => void;
}) {
  const current = state.classroom;
  const change = (patch: Partial<ClassroomProjection>) => updateClassroomProjection({ ...current, ...patch });
  const offer: PairingOffer = current.join
    ? {
        kind: "active",
        ...current.join,
        qr: { kind: "failed", detail: "QR rendering unavailable. Enter the code manually." },
      }
    : { kind: "expired", detail: "Pairing code expired." };
  const [code, setCode] = useState("");
  const [connection, setConnection] = useState<ClassroomConnectionState>({ kind: "not-connected" });
  const [command, setCommand] = useState<PairingCommandState>({ kind: "idle" });
  const [selectedId, setSelectedId] = useState("recording");
  const [position, setPosition] = useState("0");
  const [observation, setObservation] = useState<PlaybackObservation>({ kind: "paused" });
  const [playbackCommand, setPlaybackCommand] = useState<PlaybackCommandState>({ kind: "idle" });
  const [draft, setDraft] = useState<ClassroomPromptDraft>({
    title: "",
    prompt: "",
    kind: "single",
    choices: "Yes\nNo",
  });
  const [release, setRelease] = useState<PairingCommandState>({ kind: "idle" });
  const pairing: ComponentProps<typeof PairingCodePanel> = {
    offer,
    onGenerate: () =>
      change({
        join: { code: current.join?.code === "DEMO-FGHIJ" ? "DEMO-KLMNO" : "DEMO-FGHIJ", expiresLabel: "10:45 AM" },
      }),
  };
  const connectionProps: ComponentProps<typeof DevicePairingPanel> = {
    code,
    onCodeChange: setCode,
    connection,
    command,
    canPair: true,
    canLeave: true,
    onPair: () =>
      setCommand(
        offer.kind === "active" && code === offer.code
          ? { kind: "accepted", detail: "Request accepted. Waiting for the device to connect." }
          : { kind: "failed", detail: "Use the current pairing code." },
      ),
    onLeave: () => {
      setConnection({ kind: "not-connected" });
      setCommand({ kind: "idle" });
    },
    onRecheck: () => {
      if (command.kind === "accepted") setConnection({ kind: "connected", roomLabel: "Community Learning Center" });
    },
  };
  const playback: ComponentProps<typeof SharedPlaybackControls> = {
    media: [{ id: "recording", label: "Approved recording", commands: ["load", "play", "pause", "seek", "stop"] }],
    selectedId,
    onMediaChange: setSelectedId,
    position,
    onPositionChange: setPosition,
    observation,
    command: playbackCommand,
    enabled: true,
    onCommand: (kind, id) => {
      setPlaybackCommand({ kind: "accepted", detail: "Accepted: " + kind + " " + id });
      if (kind === "play") setObservation({ kind: "playing" });
      if (kind === "pause" || kind === "stop") setObservation({ kind: "paused" });
    },
  };
  const prompt: ComponentProps<typeof ClassroomPromptComposer> = {
    value: draft,
    onChange: setDraft,
    command: release,
    canRelease: true,
    valid: draft.prompt.trim().length >= 5,
    onRelease: () => {
      setRelease({ kind: "accepted", detail: "Prompt release accepted." });
      change({
        prompt: {
          text: draft.prompt.trim(),
          releaseId: crypto.randomUUID(),
          ...(draft.kind === "single"
            ? {
                choices: draft.choices
                  .split("\n")
                  .map((choice) => choice.trim())
                  .filter(Boolean),
              }
            : {}),
        },
      });
    },
  };
  return (
    <FacilitatorSessionPage
      subtitle={pilotClass.title + " · Community Learning Center · local simulation"}
      pairing={pairing}
      connection={connectionProps}
      playback={playback}
      prompt={prompt}
      participation={
        <ClassroomEvidencePanel
          state={state.classroomEvidence}
          update={(classroomEvidence) => update({ ...state, classroomEvidence })}
        />
      }
      actions={
        <>
          <Button variant="outline" onClick={() => change({ join: null })}>
            Observe expiry
          </Button>
          {current.prompt && (
            <Button variant="outline" onClick={() => change({ prompt: null })}>
              Close question
            </Button>
          )}
          <Button onClick={() => navigate(routes.display.path)}>Open classroom display</Button>
        </>
      }
    />
  );
}

/** The dedicated projector surface; the shell renders it without workspace chrome. */
export function ClassroomDisplayRoute({ projection }: { projection: ClassroomProjection }) {
  const [display, setDisplay] = useState<PresentationDisplayState>({
    kind: "activation-required",
    detail: "A local gesture is needed to open this display.",
  });
  const [scale, setScale] = useState<"standard" | "projector">("standard");
  return (
    <ClassroomDisplayPage
      state={display}
      subtitle={pilotClass.title + " · Watch together. Answer on your own device."}
      join={projection.join ?? undefined}
      prompt={projection.prompt ?? undefined}
      scale={scale}
      media={
        display.kind === "ready" ? (
          <Button variant="outline" onClick={() => setScale(scale === "standard" ? "projector" : "standard")}>
            {scale === "standard" ? "Use projector scale" : "Use standard scale"}
          </Button>
        ) : undefined
      }
      onActivate={() => setDisplay({ kind: "ready" })}
      onRecheck={() => setDisplay({ kind: "activation-required", detail: "Reopen the display." })}
      onExit={() => navigate(routes.session.path)}
      onFullscreen={() => {
        void document.documentElement.requestFullscreen?.().catch(() => {});
      }}
    />
  );
}
