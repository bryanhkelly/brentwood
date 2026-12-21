import { useState } from "react";
import { Button, CourseProfilePage, Drawer, Grid, MetricCard, Panel, ReportChart, Stack } from "../../index";
import { exampleClassArtwork } from "./example-record-images";

/** Fictional measures for the Intelligence tab, composed from the public analytics exports. */
function CourseIntelligence() {
  return (
    <Stack gap="relaxed">
      <Grid columns={3}>
        <MetricCard label="Classes using it" value="3" hint="Current adoptions in your operations" />
        <MetricCard label="Learners reached" value="41" hint="Enrolled in those Classes" />
        <MetricCard
          label="Unit completion"
          value="82%"
          hint="Completed units, current version"
          comparison={{ current: 82, prior: 73, basis: "Version 1", format: "percent", tone: "success" }}
        />
      </Grid>
      <ReportChart
        headingLevel="h2"
        spec={{
          kind: "comparison",
          title: "Completion by unit",
          description: "Share of enrolled learners who completed each unit, current version.",
          valueLabel: "Completion",
          format: "percent",
          points: [
            { id: "u1", label: "Evaluating information", value: 88 },
            { id: "u2", label: "Organizing everyday tasks", value: 84 },
            { id: "u3", label: "Responsible AI use", value: 74 },
          ],
        }}
      />
    </Stack>
  );
}

export function CourseExample({ manage = true }: { manage?: boolean }) {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  const [viewing, setViewing] = useState("versions-2");
  return (
    <>
      <CourseProfilePage
        state={{
          kind: "ready",
          record: {
            name: "Practical Digital Skills",
            imageSrc: exampleClassArtwork,
            subtitle: "DS-101 · Digital literacy · Publisher curriculum",
            description:
              "Develop confidence with digital tools, evaluate online information and practice responsible AI use.",
            status:
              viewing === "versions-2"
                ? { label: "Published", tone: "success" }
                : { label: "Archived", tone: "neutral" },
            versionNotice:
              viewing === "versions-2"
                ? undefined
                : {
                    message: "You're viewing Version 1, which is archived. Classes use Version 2.",
                    action: { label: "View current version", onSelect: () => setViewing("versions-2") },
                  },
            intelligence: <CourseIntelligence />,
            summary: [
              { id: "metric-0", label: "Units", value: "4", detail: "Example scoped snapshot" },
              { id: "metric-1", label: "Learning activities", value: "16", detail: "Example scoped snapshot" },
              { id: "metric-2", label: "Published version", value: "2", detail: "Example scoped snapshot" },
            ],
            facts: [
              { label: "Course code", value: "DS-101" },
              { label: "Subject", value: "Digital literacy" },
              { label: "Publisher", value: "Central Community Learning" },
              { label: "Version", value: "Version 2" },
            ],
            units: {
              rows: [
                {
                  id: "units-1",
                  name: "Evaluating information",
                  lessons: "2",
                  activities: "4",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Evaluating information"),
            },
            versions: {
              rows: [
                {
                  id: "versions-2",
                  name: "Digital skills v2",
                  revision: "2",
                  review: "Approved",
                  status: { label: "Current", tone: "success" },
                  openAllowed: true,
                },
                {
                  id: "versions-1",
                  name: "Digital skills v1",
                  revision: "1",
                  review: "Approved",
                  status: { label: "Archived", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: setViewing,
            },
            adoptions: {
              rows: [
                {
                  id: "adoptions-1",
                  name: "AI & Digital Skills",
                  pinned: "Version 2",
                  adoption: "Adopted",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("AI & Digital Skills"),
            },
            objectives: (
              <Panel title="Objectives">
                <ul>
                  <li>Evaluate the reliability of information found online.</li>
                  <li>Use digital tools to organize everyday tasks.</li>
                  <li>Practice responsible AI use and protect private information.</li>
                </ul>
              </Panel>
            ),
            assets: (
              <Panel title="Resources and rights">
                <p>
                  Reference curriculum exercises and practice materials. No external license is granted by this demo.
                </p>
              </Panel>
            ),
            reviews: manage ? (
              <Panel title="Reviews and publication">
                <p>Version 2 is the approved example revision. Review changes before distributing a new version.</p>
              </Panel>
            ) : undefined,
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
        actions={manage && <Button onClick={() => setOpened("Manage course")}>Manage course</Button>}
        overviewContent={
          <Panel title="Explore curriculum">
            <Button variant="outline" onClick={() => setTab("units")}>
              View curriculum
            </Button>
          </Panel>
        }
      />
      <Drawer title={opened ?? "Details"} open={!!opened} onClose={() => setOpened(undefined)}>
        <p>Fictional record preview. No command is persisted.</p>
      </Drawer>
    </>
  );
}

/** A draft course whose units are not all ready to publish. */
export function CourseDraftExample() {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <CourseProfilePage
        state={{
          kind: "ready",
          record: {
            name: "Financial Wellness",
            imageSrc: exampleClassArtwork,
            subtitle: "FW-110 · Personal finance · Version 1",
            description: "Budgeting, credit and saving workshops for community sites.",
            status: { label: "Draft", tone: "neutral" },
            facts: [
              { label: "Course code", value: "FW-110" },
              { label: "Audience", value: "Adult learners" },
              { label: "Subject", value: "Personal finance" },
            ],
            readiness: {
              title: "Before you publish",
              description: "Programs can't use this curriculum until Version 1 is published.",
              items: [
                { id: "u1", label: "Budgeting basics", state: "ready" },
                { id: "u2", label: "Understanding credit", state: "ready" },
                {
                  id: "u3",
                  label: "Reading your credit report",
                  state: "blocked",
                  detail: "No facilitator guide or handout yet.",
                  reviewAllowed: true,
                },
                {
                  id: "u4",
                  label: "Avoiding high-cost loans",
                  state: "blocked",
                  detail: "No facilitator guide or handout yet.",
                  reviewAllowed: true,
                },
              ],
              onReview: (id) => setOpened(id === "u3" ? "Reading your credit report" : "Avoiding high-cost loans"),
            },
            units: { rows: [] },
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
      />
      <Drawer title={opened ?? "Details"} open={!!opened} onClose={() => setOpened(undefined)}>
        <p>Fictional record preview. No command is persisted.</p>
      </Drawer>
    </>
  );
}
