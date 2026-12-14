import { useState } from "react";
import {
  ActionDialog,
  Avatar,
  Button,
  EntityCard,
  EmptyState,
  ClassAdministrationPage,
  DirectoryTable,
  Select,
  DashboardLayout,
  DashboardPanel,
  DashboardPreviewList,
  AgendaList,
  Grid,
  Inline,
  Link,
  PeopleDirectoryPage,
  StatusBadge,
  Field,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import {
  acceptFaculty,
  activeAgreement,
  agreementLabel,
  agreementTerms,
  money,
  pinnedAgreement,
  approveOffering,
  inviteFaculty,
  practiceMeetings,
  tuitionLabel,
  type PracticeSite,
  publishOffering,
  affiliationAt,
  practiceSitesIn,
} from "./educator-state";
import { educatorClassPath, educatorCoursePath, routes } from "./routes";
import { educatorCourses } from "./curriculum";
import { ClassProposalSetup } from "./class-proposal-setup";
import { licensingTotals } from "./licensing-state";
import { engagementLabels, professionalTotals } from "./professional-state";
import { serviceEngagementPath } from "./routes";
import { instructorFor, siteLabel, type PilotState } from "./state";
import { GuidedDecision } from "./guided-decision";
import { intakeFacts } from "./intake-records";

type Kind = "practice" | "affiliations" | "offerings" | "faculty" | "facultyReview" | "entrepreneurClass";

export function EducatorExperience({
  kind,
  id,
  state,
  update,
  go,
  managesSite,
}: {
  kind: Kind;
  id?: string;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  /** Site administration (faculty pages) is limited to sites the acting identity administers. */
  managesSite: (siteId: string) => boolean;
}) {
  const operatorSites = practiceSitesIn(state.institutions).filter(managesSite);
  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const [siteId, setSiteId] = useState<PracticeSite>(
    kind === "faculty" || kind === "facultyReview" ? (operatorSites[0] ?? "") : "center",
  );
  const [selectedId, setSelectedId] = useState("");
  const [facultyEvidenceOpen, setFacultyEvidenceOpen] = useState(false);
  const practice = state.practice;
  const courses = educatorCourses(state);
  const visible = practice.offerings.filter((item) => kind !== "facultyReview" || item.site === siteId);
  const proposal = visible.find((item) => item.id === (id ?? selectedId)) ?? (!id ? visible.at(-1) : undefined);
  const published = practice.offerings.filter((item) => item.status === "published");
  const practiceSiteLabel = (key: PracticeSite) => siteLabel(state, key);
  const siteSelect = (
    <Field label="Host site">
      <Select value={siteId} onChange={(event) => setSiteId(event.target.value)}>
        {operatorSites.map((key) => (
          <option key={key} value={key}>
            {practiceSiteLabel(key)}
          </option>
        ))}
      </Select>
    </Field>
  );
  const instructor = state.educatorPublicProfile.displayName;
  const site = practiceSiteLabel(proposal?.site ?? siteId);
  const set = (next: typeof practice) => update({ ...state, practice: next });
  const open = (key: keyof typeof routes) => () => go(routes[key].path);
  const titles = {
    practice: "My practice",
    affiliations: "My affiliations",
    offerings: "My offerings",
    faculty: "Faculty",
    facultyReview: "Class proposals",
    entrepreneurClass: "Class record",
  };
  if (kind === "entrepreneurClass" && proposal?.status === "published") {
    return (
      <ClassAdministrationPage
        selectedTab={tab}
        onTabChange={setTab}
        state={{
          kind: "ready",
          record: {
            name: proposal.title,
            status: { label: "Published", tone: "success" },
            facts: [
              { label: "Site", value: site },
              { label: "Instructor", value: instructor },
              { label: "Participation", value: "Noncredit" },
              { label: "Price", value: tuitionLabel(proposal.tuition) },
              { label: "Commercial agreement", value: pinnedAgreement(practice, proposal)?.id ?? "None" },
              { label: "Curriculum version", value: String(proposal.version) },
            ],
            summary: [{ id: "enrolled", label: "Enrolled", value: proposal.registered ? "1" : "0" }],
            roster: {
              rows: proposal.registered
                ? [
                    {
                      id: "alex",
                      name: "Alex Morgan",
                      mode: "Noncredit",
                      status: { label: "Enrolled", tone: "success" },
                    },
                  ]
                : [],
            },
            schedule: {
              rows: practiceMeetings(proposal.start).map((meeting) => ({
                id: meeting.id,
                name: meeting.detail,
                planned: meeting.label,
                actual: "Not recorded",
              })),
            },
            staff: {
              rows: [
                {
                  id: "independent-educator",
                  name: instructor,
                  role: "Independent faculty",
                  interval: "January 2027",
                  openAllowed: true,
                },
              ],
              onOpen: open("publicEducator"),
            },
            curriculum: {
              rows: [
                {
                  id: proposal.course,
                  name: courses.find((item) => item.id === proposal.course)?.title ?? proposal.title,
                  version: String(proposal.version),
                  adoption: "Pinned",
                  openAllowed: true,
                },
              ],
              onOpen: () => go(educatorCoursePath(proposal.course)),
            },
          },
        }}
        actions={
          <Inline>
            <Button variant="outline" onClick={() => go(educatorClassPath(proposal.id, "registration"))}>
              View registration
            </Button>
            <Button onClick={() => go(educatorClassPath(proposal.id, "delivery"))}>Open class workspace</Button>
          </Inline>
        }
      />
    );
  }
  if (kind === "practice") {
    return (
      <PageFrame width="dashboard">
        <PageHeader
          title="My practice"
          subtitle={instructor + " · " + state.educatorPublicProfile.title}
          actions={
            <Button variant="outline" onClick={open("publicEducator")}>
              View public profile
            </Button>
          }
        />
        <DashboardLayout
          tasks={
            <DashboardPanel title="Next steps">
              <DashboardPreviewList
                items={[
                  ...practiceSitesIn(state.institutions)
                    .filter((key) => affiliationAt(practice, key) === "invited")
                    .map((key) => ({
                      id: "invite-" + key,
                      title: "Review faculty invitation",
                      description: practiceSiteLabel(key),
                      href: "#" + routes.affiliations.path,
                    })),
                  ...courses
                    .filter((course) => course.curriculum.published === null)
                    .map((course) => ({
                      id: "curriculum-" + course.id,
                      title: "Prepare " + course.title,
                      description: "Curriculum not yet published",
                      href: "#" + educatorCoursePath(course.id),
                    })),
                  ...practice.offerings
                    .filter((item) => item.status === "approved")
                    .map((item) => ({
                      id: "publish-" + item.id,
                      title: "Publish " + item.title,
                      description: "Host site approved the class proposal",
                      href: "#" + routes.offerings.path,
                    })),
                ]}
                emptyMessage="No outstanding preparation tasks. Manage your offerings or explore new opportunities."
              />
            </DashboardPanel>
          }
          primary={
            <Stack gap="relaxed">
              <DashboardPanel
                title="My class portfolio"
                action={<Link href={"#" + routes.offerings.path}>Manage offerings</Link>}
              >
                {practice.offerings.length ? (
                  <Grid columns={2}>
                    {practice.offerings.slice(0, 6).map((item) => (
                      <EntityCard
                        key={item.id}
                        navigation="card"
                        title={item.title}
                        href={
                          "#" +
                          (item.status === "published" ? educatorClassPath(item.id, "delivery") : routes.offerings.path)
                        }
                        leading={<Avatar name={item.title} shape="square" fallbackIcon="class" />}
                        subtitle={practiceSiteLabel(item.site)}
                        status={
                          <StatusBadge tone={item.status === "published" ? "success" : "info"}>
                            {item.status}
                          </StatusBadge>
                        }
                        meta={"Curriculum version " + item.version}
                      >
                        {tuitionLabel(item.tuition)}
                      </EntityCard>
                    ))}
                  </Grid>
                ) : (
                  <EmptyState
                    kind="first-use"
                    title="No classes yet"
                    description="Publish curriculum and submit your first class proposal."
                  />
                )}
              </DashboardPanel>
              <DashboardPanel
                title="Professional engagements"
                action={<Link href={"#" + routes.educatorServices.path}>Manage services</Link>}
              >
                <RecordFacts
                  items={[
                    { label: "Active engagements", value: String(professionalTotals(state.professional).active) },
                    {
                      label: "Simulated service earnings",
                      value: money(professionalTotals(state.professional).settled),
                    },
                  ]}
                />
                <DashboardPreviewList
                  items={state.professional.engagements
                    .filter((item) => item.status !== "none")
                    .slice(0, 3)
                    .map((item) => ({
                      id: item.id,
                      title: state.professional.services.find((row) => row.id === item.serviceId)?.title ?? "Service",
                      description: item.agreedSlot || engagementLabels[item.status],
                      href: "#" + serviceEngagementPath(item.id, true),
                      status: <StatusBadge tone="neutral">{engagementLabels[item.status]}</StatusBadge>,
                    }))}
                  emptyMessage="Client requests and appointments appear here."
                />
              </DashboardPanel>
            </Stack>
          }
          rail={
            <Stack>
              <DashboardPanel title="Upcoming classes">
                <AgendaList
                  entries={published.flatMap((item) =>
                    practiceMeetings(item.start).map((meeting) => ({
                      id: item.id + ":" + meeting.id,
                      date: meeting.date,
                      timeLabel: meeting.label,
                      title: item.title + " · " + meeting.detail,
                      description: practiceSiteLabel(item.site) + " · Room A",
                      recordHref: "#" + educatorClassPath(item.id, "delivery"),
                    })),
                  )}
                  emptyMessage="Sessions appear when a class is published."
                />
              </DashboardPanel>
              <DashboardPanel title="Practice readiness">
                <Stack>
                  <RecordFacts
                    columns={1}
                    items={[
                      {
                        label: "Accepted commercial terms",
                        value: String(
                          practiceSitesIn(state.institutions).filter((key) => !!activeAgreement(practice, key)).length,
                        ),
                      },
                      { label: "Curriculum licenses", value: String(licensingTotals(state.licensing).acquired) },
                      {
                        label: "Curriculum",
                        value: state.educatorCurriculum.published === null ? "Draft" : "Published",
                      },
                      { label: "Class", value: proposal?.status ?? "Not submitted" },
                    ]}
                  />
                  <Link href={"#" + routes.affiliations.path}>Manage site relationships</Link>
                  <Link href={"#" + routes.educatorCurriculum.path}>Manage curriculum</Link>
                  <Link href={"#" + routes.educatorAgreements.path}>Manage agreements</Link>
                  <Link href={"#" + routes.publisherLicensing.path}>Manage curriculum licenses</Link>
                  <Link href={"#" + routes.educatorEarnings.path}>Review earnings</Link>
                </Stack>
              </DashboardPanel>
              <DashboardPanel title="Sponsored opportunities">
                <Stack>
                  <Typography as="p">
                    Discover sponsored opportunities and track your applications. No external funding or sponsor
                    approval is confirmed.
                  </Typography>
                  <RecordFacts
                    columns={1}
                    items={[
                      {
                        label: "Available opportunities",
                        value: String(
                          state.opportunities.opportunities.filter(
                            (item) => item.status === "published" && item.sites.length > 0,
                          ).length,
                        ),
                      },
                      { label: "My applications", value: String(state.opportunities.candidates.length) },
                    ]}
                  />
                  <Link href={"#" + routes.educatorOpportunities.path}>Explore opportunities</Link>
                </Stack>
              </DashboardPanel>
            </Stack>
          }
        />
      </PageFrame>
    );
  }
  if (kind === "faculty") {
    return (
      <PeopleDirectoryPage
        title="Faculty"
        subtitle="Manage institutional instructors and independent educators."
        query={query}
        onQueryChange={setQuery}
        filters={siteSelect}
        overlays={
          <ActionDialog
            open={facultyEvidenceOpen}
            title="Faculty recruitment record"
            description="Submitted selection and orientation evidence for this site. It does not constitute employment, clearance or credential verification."
            confirmLabel="Close record"
            onConfirm={() => setFacultyEvidenceOpen(false)}
            onClose={() => setFacultyEvidenceOpen(false)}
          >
            <Stack>
              <RecordFacts
                items={[
                  { label: "Educator", value: instructor },
                  { label: "Host site", value: practiceSiteLabel(siteId) },
                  { label: "Relationship", value: affiliationAt(practice, siteId) },
                  ...intakeFacts(state.intakeRecords, `siteHome:faculty-invite:${siteId}`),
                ]}
              />
              {affiliationAt(practice, siteId) === "active" && (
                <RecordFacts items={intakeFacts(state.intakeRecords, `practice:faculty-onboarding:${siteId}`)} />
              )}
            </Stack>
          </ActionDialog>
        }
        actions={
          <Inline>
            <GuidedDecision
              key={siteId}
              state={state}
              update={update}
              draftKey={"siteHome:faculty-invite:" + siteId}
              title="Faculty invitation"
              startLabel="Invite independent faculty"
              confirmLabel="Send faculty invitation"
              disabled={affiliationAt(practice, siteId) !== "none"}
              facts={[
                { label: "Educator", value: instructor },
                { label: "Host site", value: practiceSiteLabel(siteId) },
                { label: "Relationship", value: "Independent faculty" },
              ]}
              consequence="Invite this educator to establish a faculty relationship. They must accept before it becomes active; commercial agreements remain separate."
              apply={(current) => ({ ...current, practice: inviteFaculty(current.practice, siteId) })}
            />
            {affiliationAt(practice, siteId) !== "none" && (
              <Button variant="outline" onClick={() => setFacultyEvidenceOpen(true)}>
                Review recruitment record
              </Button>
            )}
            <Button variant="outline" onClick={open("affiliations")}>
              Open educator view
            </Button>
            <Button variant="outline" onClick={open("facultyReview")}>
              Review class proposals
            </Button>
            <Button variant="outline" onClick={open("siteAgreements")}>
              Faculty agreements
            </Button>
          </Inline>
        }
        table={{
          label: "Site faculty",
          caption: "Current and prospective faculty",
          rows: [
            ...(siteId === "center"
              ? [
                  {
                    id: "teacher",
                    name: instructorFor(state).name,
                    role: "Classroom instructor",
                    scope: practiceSiteLabel(siteId),
                    status: { label: "Active", tone: "success" as const },
                  },
                ]
              : []),
            {
              id: "independent-educator",
              name: instructor,
              role: "Independent educator",
              scope: practiceSiteLabel(siteId),
              status: {
                label:
                  affiliationAt(practice, siteId) === "none"
                    ? "Prospective"
                    : affiliationAt(practice, siteId) === "invited"
                      ? "Invitation pending"
                      : "Active faculty",
                tone: affiliationAt(practice, siteId) === "active" ? ("success" as const) : ("neutral" as const),
              },
            },
          ].filter((row) => row.name.toLowerCase().includes(query.toLowerCase())),
          rowActions: [
            {
              id: "profile",
              label: "View profile",
              allowed: () => true,
              onClick: (row) => go(row.id === "teacher" ? "/people/teacher" : routes.publicEducator.path),
            },
          ],
        }}
      />
    );
  }
  return (
    <PageFrame width="wide">
      <PageHeader title={titles[kind]} subtitle={instructor + " · " + site} />
      <Stack gap="relaxed">
        {kind === "affiliations" ? (
          <Grid columns={2}>
            {practiceSitesIn(state.institutions).map((key) => (
              <Panel key={key} title={practiceSiteLabel(key)} description="Independent faculty relationship">
                <Stack>
                  <StatusBadge tone={affiliationAt(practice, key) === "active" ? "success" : "neutral"}>
                    {affiliationAt(practice, key)}
                  </StatusBadge>
                  <RecordFacts
                    items={[
                      { label: "Facilities", value: "Room A · subject to scheduling" },
                      {
                        label: "Classes",
                        value: String(practice.offerings.filter((item) => item.site === key).length),
                      },
                      {
                        label: "Commercial terms",
                        value: activeAgreement(practice, key)
                          ? agreementLabel(activeAgreement(practice, key)!.model)
                          : "No commercial agreement",
                      },
                    ]}
                  />
                  {affiliationAt(practice, key) === "invited" && (
                    <GuidedDecision
                      state={state}
                      update={update}
                      draftKey={"practice:faculty-onboarding:" + key}
                      title="Faculty onboarding"
                      startLabel="Review faculty invitation"
                      confirmLabel="Accept faculty invitation"
                      facts={[
                        { label: "Educator", value: instructor },
                        { label: "Host site", value: practiceSiteLabel(key) },
                        { label: "Relationship", value: "Independent faculty" },
                      ]}
                      consequence="Accept the faculty relationship. Manage your affiliations, offerings and commercial agreements in their existing workspaces."
                      apply={(current) => ({ ...current, practice: acceptFaculty(current.practice, key) })}
                    />
                  )}
                  {affiliationAt(practice, key) === "active" && (
                    <Button variant="outline" onClick={open("offerings")}>
                      Manage offerings
                    </Button>
                  )}
                  <Button variant="outline" onClick={open("educatorAgreements")}>
                    Review commercial agreements
                  </Button>
                  <Button variant="outline" onClick={open("faculty")}>
                    Open site faculty view
                  </Button>
                </Stack>
              </Panel>
            ))}
          </Grid>
        ) : kind === "offerings" || kind === "facultyReview" ? (
          <Stack gap="relaxed">
            {kind === "facultyReview" && siteSelect}
            <DirectoryTable
              label="Class portfolio"
              caption="Class proposals and published offerings"
              rows={visible}
              rowKey={(row) => row.id}
              columns={[
                {
                  id: "title",
                  title: "Class",
                  render: (row) => (
                    <Button variant="ghost" onClick={() => setSelectedId(row.id)}>
                      {row.title}
                    </Button>
                  ),
                },
                { id: "site", title: "Site", render: (row) => practiceSiteLabel(row.site) },
                { id: "start", title: "Starts", render: (row) => row.start },
                { id: "tuition", title: "Tuition", render: (row) => tuitionLabel(row.tuition) },
                { id: "capacity", title: "Capacity", render: (row) => Number(row.registered) + " / " + row.capacity },
                {
                  id: "status",
                  title: "Status",
                  render: (row) => (
                    <StatusBadge tone={row.status === "published" ? "success" : "info"}>{row.status}</StatusBadge>
                  ),
                },
              ]}
              rowActionsPresentation="menu"
              rowActions={[
                { id: "details", label: "View details", allowed: () => true, onClick: (row) => setSelectedId(row.id) },
              ]}
            />
            {proposal && (
              <Panel title={proposal.title} description="Class publication and pinned curriculum">
                <Stack>
                  <RecordFacts
                    items={[
                      { label: "Site", value: practiceSiteLabel(proposal.site) },
                      {
                        label: "Curriculum",
                        value:
                          (courses.find((item) => item.id === proposal.course)?.title ?? proposal.title) +
                          " · Version " +
                          proposal.version,
                      },
                      { label: "Schedule", value: "Four weekly sessions from " + proposal.start },
                      { label: "Tuition", value: tuitionLabel(proposal.tuition) },
                      {
                        label: "Pinned commercial terms",
                        value: pinnedAgreement(practice, proposal)
                          ? agreementTerms(pinnedAgreement(practice, proposal)!)
                          : "No commercial agreement",
                      },
                    ]}
                  />
                  <Inline>
                    {kind === "facultyReview" && proposal.status === "submitted" && (
                      <Button onClick={() => set(approveOffering(practice, proposal.id))}>
                        Approve class proposal
                      </Button>
                    )}
                    {kind === "offerings" && proposal.status === "approved" && (
                      <Button onClick={() => set(publishOffering(practice, proposal.id))}>Publish class</Button>
                    )}
                    {proposal.status === "published" && (
                      <Button onClick={() => go(educatorClassPath(proposal.id, "record"))}>Open published class</Button>
                    )}
                    {proposal.status === "published" && (
                      <Button variant="outline" onClick={() => go(educatorClassPath(proposal.id, "delivery"))}>
                        Open class workspace
                      </Button>
                    )}
                  </Inline>
                </Stack>
              </Panel>
            )}
            {kind === "offerings" && (
              <ClassProposalSetup state={state} update={update} go={go} onSubmitted={setSelectedId} />
            )}
            <Button variant="outline" onClick={open(kind === "offerings" ? "facultyReview" : "offerings")}>
              {kind === "offerings" ? "Open site review" : "Open educator offerings"}
            </Button>
          </Stack>
        ) : (
          <Notice>No published class is available.</Notice>
        )}
      </Stack>
    </PageFrame>
  );
}
