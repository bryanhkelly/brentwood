import { useState } from "react";
import { Button, Drawer, Panel, CourseProfilePage } from "../../index";
import { exampleClassArtwork } from "./example-record-images";

export function CourseExample({ manage = true }: { manage?: boolean }) {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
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
            status: { label: "Published", tone: "success" },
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
                  id: "versions-1",
                  name: "Digital skills v2",
                  revision: "2",
                  review: "Approved",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Digital skills v2"),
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
