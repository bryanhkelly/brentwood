import { useState } from "react";
import {
  ActionDialog,
  Button,
  ClassAdministrationPage,
  DirectoryTable,
  Select,
  DashboardLayout,
  DashboardPanel,
  DashboardPreviewList,
  DashboardTimeline,
  Grid,
  Inline,
  Link,
  PeopleDirectoryPage,
  StatusBadge,
  Field,
  Input,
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
  permitsTuition,
  pinnedAgreement,
  approveOffering,
  inviteFaculty,
  practiceMeetings,
  practiceSites,
  practiceSiteName,
  tuitionLabel,
  validOffering,
  type PracticeSite,
  publishOffering,
  submitOffering,
} from "./educator-state";
import { educatorClassPath, educatorCoursePath, routes } from "./routes";
import { educatorCourses, primaryEducatorCourse } from "./curriculum";
import { licensingTotals } from "./licensing-state";
import { engagementLabels, professionalTotals } from "./professional-state";
import { serviceEngagementPath } from "./routes";
import { instructorFor, siteProjection, type PilotState } from "./state";
import { GuidedDecision } from "./guided-decision";
import { intakeFacts } from "./intake-records";

type Kind = "practice" | "affiliations" | "offerings" | "faculty" | "facultyReview" | "entrepreneurClass";

export function EducatorExperience({
  kind,
  id,
  state,
  update,
  go,
}: {
  kind: Kind;
  id?: string;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const [title, setTitle] = useState("AI for Small Business");
  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const [siteId, setSiteId] = useState<PracticeSite>("center");
  const [courseId, setCourseId] = useState(primaryEducatorCourse);
  const [start, setStart] = useState("2027-01-09");
  const [capacity, setCapacity] = useState("20");
  const [tuition, setTuition] = useState("0");
  const [selectedId, setSelectedId] = useState("");
  const [facultyEvidenceOpen, setFacultyEvidenceOpen] = useState(false);
  const practice = state.practice;
  const courses = educatorCourses(state);
  const course = courses.find((item) => item.id === courseId);
  const terms = activeAgreement(practice, siteId);
  const visible = practice.offerings.filter((item) => kind !== "facultyReview" || item.site === siteId);
  const proposal = visible.find((item) => item.id === (id ?? selectedId)) ?? (!id ? visible.at(-1) : undefined);
  const published = practice.offerings.filter((item) => item.status === "published");
  const siteLabel = (key: PracticeSite) => practiceSiteName(key, siteProjection(state).site);
  const siteSelect = (
    <Field label="Host site">
      <Select value={siteId} onChange={(event) => setSiteId(event.target.value === "east-bay" ? "east-bay" : "center")}>
        {practiceSites.map((key) => (
          <option key={key} value={key}>
            {siteLabel(key)}
          </option>
        ))}
      </Select>
    </Field>
  );
  const instructor = state.educatorPublicProfile.displayName;
  const site = siteLabel(proposal?.site ?? siteId);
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
      <PageFrame width="wide">
        <PageHeader
          eyebrow="Independent educator"
          title="My practice"
          subtitle={instructor + " · " + state.educatorPublicProfile.title}
          actions={
            <Button variant="outline" onClick={open("publicEducator")}>
              View public profile
            </Button>
          }
        />
        <DashboardLayout
          primary={
            <Stack gap="relaxed">
              <DashboardPanel title="Next steps">
                <DashboardPreviewList
                  items={[
                    ...practiceSites
                      .filter((key) => practice.affiliations[key] === "invited")
                      .map((key) => ({
                        id: "invite-" + key,
                        title: "Review faculty invitation",
                        description: siteLabel(key),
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
              <DashboardPanel
                title="My class portfolio"
                action={<Link href={"#" + routes.offerings.path}>Manage offerings</Link>}
              >
                <DashboardPreviewList
                  items={practice.offerings.slice(0, 5).map((item) => ({
                    id: item.id,
                    title: item.title,
                    description:
                      siteLabel(item.site) + " · " + tuitionLabel(item.tuition) + " · Version " + item.version,
                    href:
                      "#" +
                      (item.status === "published" ? educatorClassPath(item.id, "delivery") : routes.offerings.path),
                    status: (
                      <StatusBadge tone={item.status === "published" ? "success" : "info"}>{item.status}</StatusBadge>
                    ),
                  }))}
                  emptyMessage="No classes yet. Publish curriculum and submit your first class proposal."
                />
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
              <DashboardPanel title="Upcoming classes">
                <DashboardTimeline
                  entries={published.flatMap((item) =>
                    practiceMeetings(item.start).map((meeting) => ({
                      id: item.id + ":" + meeting.id,
                      time: meeting.label,
                      title: item.title + " · " + meeting.detail,
                      description: siteLabel(item.site) + " · Room A",
                      href: "#" + educatorClassPath(item.id, "delivery"),
                    })),
                  )}
                  emptyMessage="Sessions appear when a class is published."
                />
              </DashboardPanel>
            </Stack>
          }
          rail={
            <Stack>
              <DashboardPanel title="Practice readiness">
                <Stack>
                  <RecordFacts
                    columns={1}
                    items={[
                      {
                        label: "Accepted commercial terms",
                        value: String(practiceSites.filter((key) => !!activeAgreement(practice, key)).length),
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
                    approval is confirmed in this demo.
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
        eyebrow={siteLabel(siteId)}
        subtitle="Manage institutional instructors and independent educators."
        query={query}
        onQueryChange={setQuery}
        filters={siteSelect}
        overlays={
          <ActionDialog
            open={facultyEvidenceOpen}
            title="Faculty recruitment record"
            description="Submitted fictional selection and orientation evidence for this site. It does not constitute employment, clearance or credential verification."
            confirmLabel="Close record"
            onConfirm={() => setFacultyEvidenceOpen(false)}
            onClose={() => setFacultyEvidenceOpen(false)}
          >
            <Stack>
              <RecordFacts items={[
                { label: "Educator", value: instructor },
                { label: "Host site", value: siteLabel(siteId) },
                { label: "Relationship", value: practice.affiliations[siteId] },
                ...intakeFacts(state.intakeRecords, `siteHome:faculty-invite:${siteId}`),
              ]} />
              {practice.affiliations[siteId] === "active" && <RecordFacts items={intakeFacts(state.intakeRecords, `practice:faculty-onboarding:${siteId}`)} />}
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
              disabled={practice.affiliations[siteId] !== "none"}
              facts={[
                { label: "Educator", value: instructor },
                { label: "Host site", value: siteLabel(siteId) },
                { label: "Relationship", value: "Independent faculty" },
              ]}
              consequence="Invite this educator to establish a faculty relationship. They must accept before it becomes active; commercial agreements remain separate."
              apply={(current) => ({ ...current, practice: inviteFaculty(current.practice, siteId) })}
            />
            {practice.affiliations[siteId] !== "none" && (
              <Button variant="outline" onClick={() => setFacultyEvidenceOpen(true)}>Review recruitment record</Button>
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
                    scope: siteLabel(siteId),
                    status: { label: "Active", tone: "success" as const },
                  },
                ]
              : []),
            {
              id: "independent-educator",
              name: instructor,
              role: "Independent educator",
              scope: siteLabel(siteId),
              status: {
                label: practice.affiliations[siteId] === "none" ? "Prospective" : practice.affiliations[siteId] === "invited" ? "Invitation pending" : "Active faculty",
                tone: practice.affiliations[siteId] === "active" ? ("success" as const) : ("neutral" as const),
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
    <PageFrame>
      <PageHeader title={titles[kind]} subtitle={instructor + " · " + site} />
      <Stack gap="relaxed">
        {kind === "affiliations" ? (
          <Grid columns={2}>
            {practiceSites.map((key) => (
              <Panel key={key} title={siteLabel(key)} description="Independent faculty relationship">
                <Stack>
                  <StatusBadge tone={practice.affiliations[key] === "active" ? "success" : "neutral"}>
                    {practice.affiliations[key]}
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
                  {practice.affiliations[key] === "invited" && (
                    <GuidedDecision
                      state={state}
                      update={update}
                      draftKey={"practice:faculty-onboarding:" + key}
                      title="Faculty onboarding"
                      startLabel="Review faculty invitation"
                      confirmLabel="Accept faculty invitation"
                      facts={[
                        { label: "Educator", value: instructor },
                        { label: "Host site", value: siteLabel(key) },
                        { label: "Relationship", value: "Independent faculty" },
                      ]}
                      consequence="Accept the faculty relationship. Manage your affiliations, offerings and commercial agreements in their existing workspaces."
                      apply={(current) => ({ ...current, practice: acceptFaculty(current.practice, key) })}
                    />
                  )}
                  {practice.affiliations[key] === "active" && (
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
                { id: "site", title: "Site", render: (row) => siteLabel(row.site) },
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
                      { label: "Site", value: siteLabel(proposal.site) },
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
              <Panel
                title="Propose a class"
                description="Choose the host site, published curriculum, schedule and tuition."
              >
                <Stack>
                  <Grid columns={2}>
                    <Field label="Class title">
                      <Input value={title} onChange={(event) => setTitle(event.target.value)} />
                    </Field>
                    {siteSelect}
                    <Field label="Curriculum">
                      <Select value={courseId} onChange={(event) => setCourseId(event.target.value)}>
                        {courses.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title} ·{" "}
                            {item.curriculum.published === null ? "Draft" : "Version " + item.curriculum.published}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="First session">
                      <Input type="date" value={start} onChange={(event) => setStart(event.target.value)} />
                    </Field>
                    <Field label="Capacity">
                      <Input
                        type="number"
                        min={1}
                        max={24}
                        value={capacity}
                        onChange={(event) => setCapacity(event.target.value)}
                      />
                    </Field>
                    <Field label="Tuition (USD)">
                      <Input
                        type="number"
                        min={0}
                        max={10000}
                        value={tuition}
                        onChange={(event) => setTuition(event.target.value)}
                      />
                    </Field>
                  </Grid>
                  <RecordFacts
                    items={[
                      {
                        label: "Accepted commercial terms",
                        value: terms ? agreementTerms(terms) : "Free community classes only",
                      },
                      {
                        label: "Estimated gross at capacity",
                        value: money(Math.max(0, Number(capacity) * Number(tuition) * 100) || 0),
                      },
                    ]}
                  />
                  {!permitsTuition(terms, Number(tuition)) && (
                    <Notice>
                      Tuition must match the accepted site agreement. Review commercial terms before submitting.
                    </Notice>
                  )}
                  <Inline>
                    <Button
                      disabled={
                        !course ||
                        course.curriculum.published === null ||
                        practice.affiliations[siteId] !== "active" ||
                        !tuition.trim() ||
                        !permitsTuition(terms, Number(tuition)) ||
                        !validOffering({
                          site: siteId,
                          course: courseId,
                          title,
                          start,
                          capacity: Number(capacity),
                          tuition: Number(tuition),
                        })
                      }
                      onClick={() => {
                        if (!course) return;
                        const next = submitOffering(practice, course.curriculum, {
                          site: siteId,
                          course: courseId,
                          title,
                          start,
                          capacity: Number(capacity),
                          tuition: Number(tuition),
                        });
                        if (next !== practice) {
                          set(next);
                          setSelectedId(next.offerings.at(-1)!.id);
                        }
                      }}
                    >
                      Submit class proposal
                    </Button>
                    <Button variant="outline" onClick={open("affiliations")}>
                      Review faculty affiliation
                    </Button>
                    <Button variant="outline" onClick={open("educatorAgreements")}>
                      Review agreements
                    </Button>
                    <Button variant="outline" onClick={open("educatorCurriculum")}>
                      Publish curriculum first
                    </Button>
                  </Inline>
                </Stack>
              </Panel>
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
