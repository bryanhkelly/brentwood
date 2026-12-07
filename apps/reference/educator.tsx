import { useState } from "react";
import {
  Button,
  ClassAdministrationPage,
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
import { acceptFaculty, approveOffering, inviteFaculty, publishOffering, submitOffering } from "./educator-state";
import { routes } from "./routes";
import { siteProjection, type PilotState } from "./state";

type Kind =
  | "practice"
  | "affiliations"
  | "offerings"
  | "faculty"
  | "facultyReview"
  | "entrepreneurClass"
  | "educatorEarnings";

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
            summary: [{ id: "enrolled", label: "Enrolled", value: "0" }],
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
        actions={<Button onClick={open("offerings")}>My offerings</Button>}
      />
    );
  }
  return (
    <PageFrame>
      <PageHeader title={titles[kind]} subtitle={instructor + " · " + site} />
      <Stack gap="relaxed">
        {kind === "practice" ? (
          <>
            <Panel title="Independent teaching practice" description="Teach, create curriculum and grow your practice.">
              <Stack>
                <RecordFacts
                  label="Practice overview"
                  items={[
                    { label: "Faculty publishing agreement", value: practice.affiliation },
                    { label: "Published curriculum", value: String(state.educatorCurriculum.published ?? "Not published") },
                    { label: "Independent classes", value: proposal?.status === "published" ? "1" : "0" },
                    { label: "Recorded earnings", value: "$0" },
                  ]}
                />
                <Button onClick={open("affiliations")}>Manage affiliations</Button>
                <Button variant="outline" onClick={open("educatorCurriculum")}>
                  Manage curriculum
                </Button>
                <Button variant="outline" onClick={open("offerings")}>
                  Manage offerings
                </Button>
                <Button variant="outline" onClick={open("educatorProfile")}>
                  Edit professional profile
                </Button>
                <Button variant="outline" onClick={open("educatorEarnings")}>
                  View earnings
                </Button>
              </Stack>
            </Panel>
            <Panel title="Sponsored entrepreneurship" description="Illustrative opportunity, not a sponsor agreement.">
              <Stack>
                <Typography as="p">
                  A community center may help independent educators apply to external opportunities such as OpenWorks.
                  The sponsor controls selection and compensation.
                </Typography>
                <Typography as="p">
                  This demo uses a fictional sponsored class. No real application, payments or sponsor affiliation exists.
                </Typography>
              </Stack>
            </Panel>
          </>
        ) : kind === "affiliations" || kind === "faculty" ? (
          <Panel title="Independent faculty" description="Independent practitioner · separate from the institution’s classroom teacher.">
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
              {kind === "faculty" ? (
                <Button disabled={practice.affiliation !== "none"} onClick={() => set(inviteFaculty(practice))}>
                  Invite independent faculty
                </Button>
              ) : (
                <Button disabled={practice.affiliation !== "invited"} onClick={() => set(acceptFaculty(practice))}>
                  Accept faculty invitation
                </Button>
              )}
              <Button variant="outline" onClick={open(kind === "faculty" ? "affiliations" : "faculty")}>
                {kind === "faculty" ? "Open educator view" : "Open site faculty view"}
              </Button>
              <Button variant="outline" onClick={open(kind === "faculty" ? "facultyReview" : "offerings")}>
                {kind === "faculty" ? "Review class proposals" : "Manage offerings"}
              </Button>
            </Stack>
          </Panel>
        ) : kind === "offerings" || kind === "facultyReview" ? (
          <Panel title="AI workshop" description="Publish a native noncredit Class using an immutable curriculum version.">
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
                        disabled={practice.affiliation !== "active" || state.educatorCurriculum.published === null || !title.trim()}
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
              {proposal?.status === "published" && <Button onClick={open("entrepreneurClass")}>Open published class</Button>}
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
