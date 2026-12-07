import { useState } from "react";
import {
  DashboardPanel,
  DashboardPreviewList,
  Field,
  Grid,
  Inline,
  Link,
  MetricCard,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  Select,
  Stack,
  StaffClassWorkspacePage,
  Typography,
} from "@becomuna/brentwood";
import { demoOfferings } from "./ecosystem-state";
import { routes } from "./routes";
import { teachingPortfolio, teachingWork, type TeachingRole } from "./teaching-state";
import type { PilotState } from "./state";

export function TeachingQueuePreview({ state, role }: { state: PilotState; role: TeachingRole }) {
  const work = teachingWork(state, role);
  return (
    <DashboardPanel
      title="Teaching work queue"
      action={<Link href={"#" + (role === "practice" ? routes.practiceQueue.path : routes.teachingQueue.path)}>View all</Link>}
    >
      <DashboardPreviewList
        items={work.slice(0, 5).map((item) => ({
          id: item.id,
          title: item.title,
          description: item.detail,
          meta: item.category,
          href: "#" + item.path,
        }))}
        emptyMessage="No outstanding work in the connected reference records."
      />
    </DashboardPanel>
  );
}

export function TeachingWorkspace({
  state,
  role,
  queue,
}: {
  state: PilotState;
  role: TeachingRole;
  queue: boolean;
}) {
  const [filter, setFilter] = useState("all");
  const [selectedClass, setSelectedClass] = useState("all");
  const portfolio = teachingPortfolio(state, role);
  const work = teachingWork(state, role);
  const visible = work.filter(
    (item) =>
      (filter === "all" || item.category === filter) &&
      (selectedClass === "all" || item.classId === selectedClass),
  );
  return (
    <PageFrame width="wide">
      <PageHeader
        eyebrow={role === "practice" ? "Independent educator" : "Instructor"}
        title={queue ? "Teaching work queue" : "My Teaching"}
        subtitle={queue ? "Outstanding work from your connected teaching records." : "Your assigned Classes and instructional responsibilities."}
        actions={
          <Link href={"#" + (queue
            ? role === "practice" ? routes.practiceTeaching.path : routes.myTeaching.path
            : role === "practice" ? routes.practiceQueue.path : routes.teachingQueue.path)}>
            {queue ? "My Teaching" : "Open work queue"}
          </Link>
        }
      />
      <Stack gap="relaxed">
        <Grid columns={3}>
          <MetricCard label="Teaching portfolio" value={portfolio.length} />
          <MetricCard label="Class enrollments" value={portfolio.reduce((total, item) => total + item.learners, 0)} />
          <MetricCard label="Outstanding work" value={work.length} />
        </Grid>
        {queue ? (
          <Panel title="Work requiring attention">
            <Stack>
              <Inline>
                <Field label="Work type">
                  <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
                    <option value="all">All work</option>
                    {[...new Set(work.map((item) => item.category))].map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Class">
                  <Select value={selectedClass} onChange={(event) => setSelectedClass(event.target.value)}>
                    <option value="all">All classes and shared work</option>
                    {portfolio.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                  </Select>
                </Field>
              </Inline>
              <DashboardPreviewList
                items={visible.map((item) => ({
                  id: item.id,
                  title: item.title,
                  description: item.detail,
                  meta: item.category,
                  href: "#" + item.path,
                }))}
                emptyMessage="No outstanding work matches this view."
              />
            </Stack>
          </Panel>
        ) : (
          <>
            <Panel title="My classes">
              <DashboardPreviewList
                items={portfolio.map((item) => ({
                  id: item.id,
                  title: item.title,
                  description: item.description,
                  meta: item.status + " · " + item.learners + " enrolled",
                  href: "#" + item.path,
                }))}
                emptyMessage="No Class proposals or published classes. Manage offerings to get started."
              />
            </Panel>
            <TeachingQueuePreview state={state} role={role} />
          </>
        )}
      </Stack>
    </PageFrame>
  );
}

export function SecondaryTeachingClass({ state }: { state: PilotState }) {
  const [tab, setTab] = useState("overview");
  const offering = demoOfferings.find((item) => item.id === "demo-secondary")!;
  const completed = state.ecosystem[offering.id];
  return (
    <StaffClassWorkspacePage
      state={{
        kind: "ready",
        record: {
          name: offering.title,
          subtitle: "Instructor · " + offering.organization,
          status: { label: "Assigned", tone: "info" },
          facts: [
            { label: "Delivery", value: offering.delivery },
            { label: "Participation", value: "Credit" },
          ],
          summary: [
            { id: "enrolled", label: "Enrolled", value: completed ? "1" : "0" },
            { id: "activities", label: "Recorded learning activities", value: String(completed?.length ?? 0) },
          ],
          roster: {
            rows: completed
              ? [{
                  id: "alex",
                  name: "Alex Morgan",
                  detail: "Grade 10",
                  mode: "Credit",
                  status: { label: "Enrolled", tone: "success" },
                }]
              : [],
          },
          schedule: { rows: [] },
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      actions={<Link href={"#" + routes.myTeaching.path}>My Teaching</Link>}
      overviewContent={
        <Stack>
          <Panel title="Academic work">
            <Stack>
              <Typography as="p">{offering.description}</Typography>
              <Link href="#/assessment-scoring/demo-secondary">Open Secondary Academy gradebook</Link>
              {!completed && <Notice>Approved admission is required before recording academic results.</Notice>}
            </Stack>
          </Panel>
          <Panel title="Learning activities">
            <Stack>
              {offering.lessons.map((lesson) => (
                <Typography key={lesson} as="p">{lesson + (completed?.includes(lesson) ? " · Completed" : "")}</Typography>
              ))}
            </Stack>
          </Panel>
        </Stack>
      }
    />
  );
}
