import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionFooter,
  Button,
  DashboardPanel,
  DisclosureSection,
  Drawer,
  Field,
  FormattedTextField,
  LearnerWorkPage,
  Link,
  MasterDetailListItem,
  ProductIcon,
  RecordLayout,
  SaveStatus,
  Select,
  Stack,
  Typography,
  type FormattedContentBlock,
  type LearnerWorkPageProps,
} from "../index";

const meta = {
  title: "07 Product pages/Learner/Assignments and grades",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const assignments = [
  {
    id: "a1",
    title: "Evaluate online sources",
    className: "Digital information skills",
    detail: "Written assignment",
    due: "Dec 4, 11:59 PM",
    status: { label: "Missing", tone: "attention" },
    openAllowed: true,
  },
  {
    id: "a2",
    title: "Linear equations practice",
    className: "Algebra I",
    detail: "Practice set",
    due: "Dec 8, 11:59 PM",
    status: { label: "To do", tone: "info" },
    openAllowed: true,
  },
  {
    id: "a3",
    title: "Personal budget worksheet",
    className: "Financial literacy",
    detail: "Project",
    due: "Dec 10, 5:00 PM",
    status: { label: "To do", tone: "info" },
    openAllowed: true,
  },
  {
    id: "a4",
    title: "Responsible AI reflection",
    className: "Digital information skills",
    detail: "Reflection",
    due: "Dec 3, 11:59 PM",
    status: { label: "Submitted", tone: "neutral" },
    openAllowed: true,
  },
  {
    id: "a5",
    title: "Reading comprehension",
    className: "English I",
    detail: "Assessment",
    due: "Dec 2, 11:59 PM",
    status: { label: "Feedback available", tone: "success" },
    feedback: "View feedback",
    openAllowed: true,
  },
] as const;
const grades = [
  {
    id: "g1",
    title: "Reading comprehension",
    className: "English I",
    releasedResult: "18 / 20",
    status: { label: "Released", tone: "success" },
    feedback: "Instructor comments",
    openAllowed: true,
  },
  {
    id: "g2",
    title: "Foundations quiz",
    className: "Algebra I",
    releasedResult: "9 / 10",
    status: { label: "Released", tone: "success" },
    openAllowed: true,
  },
  {
    id: "g3",
    title: "Digital safety checkpoint",
    className: "Digital information skills",
    releasedResult: "Complete",
    status: { label: "Released", tone: "success" },
    openAllowed: true,
  },
] as const;
function Example({ view = "assignments" }: { view?: LearnerWorkPageProps["view"] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string>();
  const all = view === "assignments" ? assignments : grades;
  const rows = all.filter(
    (row) =>
      (row.title + " " + row.className).toLowerCase().includes(query.toLowerCase()) &&
      (filter === "all" || row.status.label === filter),
  );
  const selected = all.find((row) => row.id === open);
  return (
    <>
      <LearnerWorkPage
        view={view}
        state={{ kind: "ready", rows }}
        context="Fall 2026 · Alex Morgan · All authorized Classes"
        query={query}
        onQueryChange={setQuery}
        summary={
          view === "assignments"
            ? [
                { id: "due", label: "To do", value: "2", detail: "Upcoming deadlines" },
                { id: "missing", label: "Missing", value: "1", detail: "Past due" },
                { id: "submitted", label: "Submitted", value: "1", detail: "Awaiting review" },
                { id: "feedback", label: "Feedback available", value: "1" },
              ]
            : [{ id: "released", label: "Released results", value: "3", detail: "Current period" }]
        }
        filters={
          view === "assignments" && (
            <Field label="Status">
              <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
                <option value="all">All statuses</option>
                <option>To do</option>
                <option>Missing</option>
                <option>Submitted</option>
                <option>Feedback available</option>
              </Select>
            </Field>
          )
        }
        onOpen={setOpen}
      />
      <Drawer open={!!selected} title={selected?.title ?? "Activity"} onClose={() => setOpen(undefined)}>
        {selected && <p>{selected.className}</p>}
        <Button variant="outline" onClick={() => setOpen(undefined)}>
          Close activity
        </Button>
      </Drawer>
    </>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const GradesVisualReview: Story = { render: () => <Example view="grades" /> };
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Status" }), "Missing");
    await expect(canvas.queryByText("Linear equations practice")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Evaluate online sources" }));
    await expect(canvas.getByRole("dialog", { name: "Evaluate online sources" })).toBeVisible();
  },
};
export const Empty: Story = {
  render: () => (
    <LearnerWorkPage view="assignments" state={{ kind: "ready", rows: [] }} query="" onQueryChange={() => undefined} />
  ),
};
export const Restricted: Story = {
  render: () => (
    <LearnerWorkPage
      view="grades"
      state={{ kind: "restricted", message: "Select an authorized account context." }}
      query=""
      onQueryChange={() => undefined}
    />
  ),
};

function DetailExample() {
  const [blocks, setBlocks] = useState<FormattedContentBlock[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(true);
  const started = blocks.length > 0;
  return (
    <LearnerWorkPage
      view="assignments"
      state={{ kind: "ready", rows: assignments }}
      query=""
      onQueryChange={() => undefined}
      navigation={<Link href="#assignments">Assignments</Link>}
      detailTitle="Evaluate online sources"
      context="Digital information skills"
      detailClassHref="#class"
      detailMeta="· Jordan Williams"
      detailStatus={{ label: submitted ? "Submitted" : started ? "In progress" : "Assigned", tone: "info" }}
      detailFacts={[
        { id: "due", icon: "calendar", value: "Due Dec 4, 11:59 PM PT" },
        { id: "points", icon: "points", value: "20 points" },
        { id: "type", icon: "document", value: "Written response" },
      ]}
      detailActions={
        <Button>
          <ProductIcon name="help" />
          Get help
        </Button>
      }
      detail={
        <Stack>
          <RecordLayout
            header={null}
            railLabel="Assignment resources and rubric"
            main={
              <>
                <DisclosureSection
                  title="Assignment overview"
                  icon="assignment"
                  collapsedSummary="Assignment and task"
                  headingLevel="h2"
                  open={overviewOpen}
                  onOpenChange={setOverviewOpen}
                >
                  <Typography as="p">
                    Evaluate two sources and compare their credibility using specific evidence.
                  </Typography>
                </DisclosureSection>
                <DashboardPanel id="assignment-response" title="Your response">
                  <FormattedTextField
                    labelledBy="assignment-response-title"
                    placeholder="Write your response here"
                    size={overviewOpen ? "standard" : "tall"}
                    blocks={blocks}
                    disabled={submitted}
                    onChange={setBlocks}
                  />
                </DashboardPanel>
              </>
            }
            rail={
              <DashboardPanel title="Source materials" icon={<ProductIcon name="class" />}>
                <MasterDetailListItem
                  href="#source"
                  icon="document"
                  title="Source credibility guide"
                  description="Document · Session 1"
                />
              </DashboardPanel>
            }
          />
          <ActionFooter
            layout="step"
            sticky
            leading={
              started && (
                <SaveStatus
                  presentation="inline"
                  state={{ kind: "saved" }}
                  label="All changes saved"
                  timeLabel="Saved just now"
                />
              )
            }
          >
            <Button disabled={!started || submitted} onClick={() => setSubmitted(true)}>
              Submit assignment
            </Button>
          </ActionFooter>
        </Stack>
      }
    />
  );
}
export const DetailInteractive: Story = {
  render: () => <DetailExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Evaluate online sources" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /Source credibility guide/ })).toBeVisible();
    await expect(canvas.queryByRole("textbox", { name: "Search work" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("table")).not.toBeInTheDocument();
    await userEvent.click(await canvas.findByRole("textbox", { name: "Your response" }));
    document.execCommand("insertText", false, "I compared both sources.");
    await expect(await canvas.findByText("In progress", { exact: true })).toBeVisible();
    await expect(canvas.getByText("All changes saved")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Assignment overview" }));
    await expect(canvas.getByText("Assignment and task")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Your response" })).toHaveTextContent("I compared both sources.");
    await userEvent.click(canvas.getByRole("button", { name: "Submit assignment" }));
    await expect(canvas.getByText("Submitted", { exact: true })).toBeVisible();
  },
};

function ClassSections() {
  const [shown, setShown] = useState(1);
  const classes = [
    { id: "algebra", title: "Algebra I", detail: "active" },
    { id: "history", title: "World History", detail: "active" },
  ];
  return (
    <LearnerWorkPage
      view="assignments"
      context="Learning records for the selected, authorized account context."
      state={{ kind: "ready", rows: [], partial: "Additional authorized Classes exist beyond this bounded read." }}
      navigation={<Link href="#learning">Back to My Learning</Link>}
      sections={classes.slice(0, shown).map((item) => ({
        ...item,
        content: <Typography as="p">Assignments for {item.title}.</Typography>,
      }))}
      onShowMore={shown < classes.length ? () => setShown(shown + 1) : undefined}
    />
  );
}

export const PerClassSections: Story = {
  render: () => <ClassSections />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("textbox", { name: "Search work" })).not.toBeInTheDocument();
    await expect(canvas.getByText("Additional authorized Classes exist beyond this bounded read.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Show more Classes" }));
    await expect(canvas.getByRole("heading", { name: "World History" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Show more Classes" })).not.toBeInTheDocument();
  },
};

/** A guardian reads one Class's released results for the selected dependent. */
export const FamilyClassGrades: Story = {
  render: () => (
    <LearnerWorkPage
      view="grades"
      title="Released learning results"
      subtitle="Selected account context: Alex Morgan"
      state={{ kind: "ready", rows: [] }}
      navigation={<Link href="#family">Back to Family</Link>}
      sections={[
        {
          id: "algebra",
          title: "Algebra I",
          detail: "active",
          content: <Typography as="p">Foundations quiz: 9 / 10, released.</Typography>,
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Released learning results" })).toBeVisible();
    await expect(canvas.getByText("Selected account context: Alex Morgan")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Back to Family" })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Algebra I" })).toBeVisible();
    await expect(canvas.queryByRole("heading", { level: 1, name: "Released grades" })).not.toBeInTheDocument();
  },
};
