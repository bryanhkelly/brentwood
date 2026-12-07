import { useState } from "react";
import {
  Button,
  ClassAdministrationPage,
  DashboardLayout,
  DashboardPanel,
  DashboardPreviewList,
  DashboardShortcut,
  DashboardTimeline,
  Grid,
  Inline,
  Link,
  PeopleDirectoryPage,
  ProductIcon,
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
  approveOffering,
  inviteFaculty,
  practiceMeetings,
  publishOffering,
  submitOffering,
} from "./educator-state";
import { routes } from "./routes";
import { instructorFor, siteProjection, type PilotState } from "./state";

type Kind =
  "practice" | "affiliations" | "offerings" | "faculty" | "facultyReview" | "entrepreneurClass" | "educatorEarnings";

export function EducatorExperience({
  kind,
  state,
  update,
  go,
}: {
  kind: Kind;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const [title, setTitle] = useState("AI for Small Business");
  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const practice = state.practice;
  const proposal = practice.proposal;
  const instructor = state.educatorPublicProfile.displayName;
  const site = siteProjection(state).site;
  const set = (next: typeof practice) => update({ ...state, practice: next });
  const open = (key: keyof typeof routes) => () => go(routes[key].path);
  const titles = {
    practice: "My practice",
    affiliations: "My affiliations",
    offerings: "My offerings",
    faculty: "Faculty",
    facultyReview: "Class proposals",
    entrepreneurClass: "Class record",
    educatorEarnings: "Earnings",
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
              { label: "Price", value: "Sponsored · no tuition" },
              { label: "Curriculum version", value: String(proposal.version) },
            ],
            summary: [{ id: "enrolled", label: "Enrolled", value: practice.registered ? "1" : "0" }],
            roster: {
              rows: practice.registered
                ? [{ id: "alex", name: "Alex Morgan", mode: "Noncredit", status: { label: "Enrolled", tone: "success" } }]
                : [],
            },
            schedule: {
              rows: practiceMeetings.map((meeting) => ({
                id: meeting.id,
                name: meeting.detail,
                planned: meeting.label,
                actual: "Not recorded",
              })),
            },
            staff: {
              rows: [{ id: "independent-educator", name: instructor, role: "Independent faculty", interval: "January 2027", openAllowed: true }],
              onOpen: open("publicEducator"),
            },
            curriculum: {
              rows: [
                {
                  id: "ai-business-curriculum",
                  name: "AI for Small Business",
                  version: String(proposal.version),
                  adoption: "Pinned",
                  openAllowed: true,
                },
              ],
              onOpen: () => go(routes.educatorCurriculum.path),
            },
          },
        }}
        actions={
          <Inline>
            <Button variant="outline" onClick={open("educatorRegistration")}>View registration</Button>
            <Button onClick={open("educatorDelivery")}>Open class workspace</Button>
          </Inline>
        }
      />
    );
  }
  if (kind === "practice") {
    const published = proposal?.status === "published";
    return (
      <PageFrame width="wide">
        <PageHeader
          eyebrow="Independent educator"
          title="My practice"
          subtitle={instructor + " · " + state.educatorPublicProfile.title}
          actions={<Button variant="outline" onClick={open("publicEducator")}>View public profile</Button>}
        />
        <DashboardLayout
          quickActions={
            <>
              {([
                ["My affiliations", "Manage site relationships", "site", routes.affiliations.path],
                ["My curriculum", "Create and publish learning content", "class", routes.educatorCurriculum.path],
                ["My offerings", "Propose and publish classes", "program", routes.offerings.path],
                ["Earnings", "Review practice finances", "evidence", routes.educatorEarnings.path],
              ] as const).map(([label, description, icon, path]) => (
                <DashboardShortcut key={path} title={label} description={description} icon={<ProductIcon name={icon} />}>
                  <Link href={"#" + path}>{label}</Link>
                </DashboardShortcut>
              ))}
            </>
          }
          primary={
            <Stack gap="relaxed">
              <Grid columns={4}>
                {[
                  ["Active sites", practice.affiliation === "active" ? "1" : "0"],
                  ["Published classes", published ? "1" : "0"],
                  ["Learners enrolled", practice.registered ? "1" : "0"],
                  ["Recorded earnings", "$0"],
                ].map(([label, value]) => (
                  <Panel key={label} title={label}>
                    <Typography variant="metric">{value}</Typography>
                  </Panel>
                ))}
              </Grid>
              <DashboardPanel title="My class portfolio" action={<Button onClick={open("offerings")}>Manage offerings</Button>}>
                <DashboardPreviewList
                  items={proposal ? [{
                    id: "ai-business",
                    title: proposal.title,
                    description: site + " · Noncredit · Curriculum version " + proposal.version,
                    href: "#" + (published ? routes.educatorDelivery.path : routes.offerings.path),
                    status: <StatusBadge tone={published ? "success" : "info"}>{proposal.status}</StatusBadge>,
                  }] : []}
                  emptyMessage="No classes yet. Publish curriculum and submit your first class proposal."
                />
              </DashboardPanel>
              <DashboardPanel title="Upcoming classes">
                <DashboardTimeline entries={published ? practiceMeetings.map((meeting) => ({
                  id: meeting.id,
                  time: meeting.label,
                  title: meeting.detail,
                  description: site + " · Room A",
                  href: "#" + routes.educatorDelivery.path,
                })) : []} emptyMessage="Sessions appear when a class is published." />
              </DashboardPanel>
            </Stack>
          }
          rail={
            <Stack>
              <DashboardPanel title="Practice readiness">
                <Stack>
                  <RecordFacts columns={1} items={[
                    { label: "Faculty agreement", value: practice.affiliation },
                    { label: "Curriculum", value: state.educatorCurriculum.published === null ? "Draft" : "Published" },
                    { label: "Class", value: proposal?.status ?? "Not submitted" },
                  ]} />
                  <Button variant="outline" onClick={open("educatorProfile")}>Edit professional profile</Button>
                </Stack>
              </DashboardPanel>
              <DashboardPanel title="Sponsored opportunities">
                <Typography as="p">OpenWorks is an example of external sponsorship. No funding or sponsor approval is confirmed in this demo.</Typography>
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
        eyebrow={site}
        subtitle="Manage institutional instructors and independent educators."
        query={query}
        onQueryChange={setQuery}
        actions={
          <Inline>
            <Button disabled={practice.affiliation !== "none"} onClick={() => set(inviteFaculty(practice))}>
              Invite independent faculty
            </Button>
            <Button variant="outline" onClick={open("affiliations")}>Open educator view</Button>
            <Button variant="outline" onClick={open("facultyReview")}>Review class proposals</Button>
          </Inline>
        }
        table={{
          label: "Site faculty",
          caption: "Current and prospective faculty",
          rows: [
            { id: "teacher", name: instructorFor(state).name, role: "Classroom instructor", scope: site, status: { label: "Active", tone: "success" as const } },
            { id: "independent-educator", name: instructor, role: "Independent educator", scope: site, status: {
              label: practice.affiliation === "none" ? "Prospective" : practice.affiliation,
              tone: practice.affiliation === "active" ? "success" as const : "neutral" as const,
            } },
          ].filter((row) => row.name.toLowerCase().includes(query.toLowerCase())),
          rowActions: [{
            id: "profile",
            label: "View profile",
            allowed: () => true,
            onClick: (row) => go(row.id === "teacher" ? "/people/teacher" : routes.publicEducator.path),
          }],
        }}
      />
    );
  }
  return (
    <PageFrame>
      <PageHeader title={titles[kind]} subtitle={instructor + " · " + site} />
      <Stack gap="relaxed">
        {kind === "affiliations" ? (
          <Panel
            title="Independent faculty"
            description="Independent practitioner · separate from the institution’s classroom teacher."
          >
            <Stack>
              <RecordFacts
                label="Faculty agreement"
                items={[
                  { label: "Educator", value: instructor },
                  { label: "Host site", value: site },
                  { label: "Agreement", value: practice.affiliation },
                  { label: "Facilities", value: "Room A · subject to scheduling" },
                  { label: "Commercial terms", value: "Sponsored pilot · no tuition" },
                ]}
              />
              <Button disabled={practice.affiliation !== "invited"} onClick={() => set(acceptFaculty(practice))}>
                Accept faculty invitation
              </Button>
              <Inline>
                <Button variant="outline" onClick={open("faculty")}>Open site faculty view</Button>
                <Button variant="outline" onClick={open("offerings")}>Manage offerings</Button>
              </Inline>
            </Stack>
          </Panel>
        ) : kind === "offerings" || kind === "facultyReview" ? (
          <Panel
            title="AI workshop"
            description="Publish a native noncredit Class using an immutable curriculum version."
          >
            <Stack>
              {proposal ? (
                <RecordFacts
                  label="Class proposal"
                  items={[
                    { label: "Class", value: proposal.title },
                    { label: "Site", value: site },
                    { label: "Curriculum version", value: String(proposal.version) },
                    { label: "Status", value: proposal.status },
                    { label: "Capacity", value: "20" },
                    { label: "Tuition", value: "Free · sponsored illustration" },
                  ]}
                />
              ) : (
                <Notice>No class proposal submitted.</Notice>
              )}
              {kind === "offerings" ? (
                <>
                  {!proposal && (
                    <>
                      <Field label="Class title">
                        <Input value={title} onChange={(event) => setTitle(event.target.value)} />
                      </Field>
                      <Button
                        disabled={
                          practice.affiliation !== "active" ||
                          state.educatorCurriculum.published === null ||
                          !title.trim()
                        }
                        onClick={() => set(submitOffering(practice, state.educatorCurriculum, title))}
                      >
                        Submit class proposal
                      </Button>
                      <Button variant="outline" onClick={open("affiliations")}>
                        Review faculty affiliation
                      </Button>
                      <Button variant="outline" onClick={open("educatorCurriculum")}>
                        Publish curriculum first
                      </Button>
                    </>
                  )}
                  {proposal?.status === "approved" && (
                    <Button onClick={() => set(publishOffering(practice))}>Publish class</Button>
                  )}
                  <Button variant="outline" onClick={open("facultyReview")}>
                    Open site review
                  </Button>
                </>
              ) : (
                <>
                  <Button disabled={proposal?.status !== "submitted"} onClick={() => set(approveOffering(practice))}>
                    Approve class proposal
                  </Button>
                  <Button variant="outline" onClick={open("offerings")}>
                    Open educator offerings
                  </Button>
                </>
              )}
              {proposal?.status === "published" && (
                <Button onClick={open("entrepreneurClass")}>Open published class</Button>
              )}
            </Stack>
          </Panel>
        ) : kind === "educatorEarnings" ? (
          <Panel title="Practice finances" description="Illustrative agreement; no real money or payment processing.">
            <Stack>
              <RecordFacts
                label="Earnings summary"
                items={[
                  { label: "Tuition collected", value: "$0" },
                  { label: "Sponsor compensation confirmed", value: "$0" },
                  { label: "Site settlement", value: "$0" },
                  { label: "Educator payout", value: "$0" },
                ]}
              />
              <Notice>External funding is not assumed or recorded as earned income.</Notice>
              <Button onClick={open("practice")}>Return to practice</Button>
            </Stack>
          </Panel>
        ) : (
          <Notice>No published class is available.</Notice>
        )}
      </Stack>
    </PageFrame>
  );
}
