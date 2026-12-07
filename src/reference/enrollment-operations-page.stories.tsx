import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  Button,
  EnrollmentOperationsPage,
  Field,
  Notice,
  Panel,
  Select,
  Stack,
  type EnrollmentOperationsPageProps,
  type EnrollmentQueueRow,
  type EnrollmentQueueView,
} from "../index";
import { examplePortrait } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Administration/Enrollment",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const applications: EnrollmentQueueRow[] = [
  {
    id: "a",
    name: "Maya Bennett",
    photoSrc: examplePortrait,
    reference: "APP-26081",
    program: "Valor Academy · Grade 10",
    className: "Fall 2026 intake",
    participation: "Credit",
    status: { label: "Submitted", tone: "info" },
    nextStep: "Review application",
    updated: "Dec 5, 2026",
    reviewAllowed: true,
  },
  {
    id: "b",
    name: "Jordan Lee",
    reference: "APP-26082",
    program: "After-school enrichment",
    className: "Math lab",
    participation: "Noncredit",
    status: { label: "Admitted", tone: "success" },
    nextStep: "Confirm Class placement",
    updated: "Dec 4, 2026",
    reviewAllowed: true,
  },
  {
    id: "c",
    name: "Alex Morgan",
    reference: "APP-26083",
    program: "AI & Digital Skills",
    className: "Community workshop",
    participation: "Noncredit",
    status: { label: "Submitted", tone: "info" },
    nextStep: "Review application",
    updated: "Dec 4, 2026",
    reviewAllowed: true,
  },
  {
    id: "d",
    name: "Sam Rivera",
    reference: "APP-26084",
    program: "Summer learning",
    className: "Summer 2027",
    participation: "Credit",
    status: { label: "Deferred", tone: "neutral" },
    nextStep: "Review later",
    updated: "Dec 3, 2026",
    reviewAllowed: true,
  },
  {
    id: "e",
    name: "Casey Thompson",
    reference: "APP-26085",
    program: "Community adult learning",
    className: "Digital essentials",
    participation: "Audit",
    status: { label: "Submitted", tone: "info" },
    nextStep: "Review application",
    updated: "Dec 2, 2026",
    reviewAllowed: true,
  },
];
const placements: EnrollmentQueueRow[] = [
  {
    ...applications[1]!,
    id: "p1",
    reference: "ENR-2041",
    status: { label: "Active", tone: "success" },
    nextStep: "Participation active",
  },
  {
    ...applications[2]!,
    id: "p2",
    reference: "ENR-2042",
    status: { label: "Pending", tone: "attention" },
    nextStep: "Await placement activation",
  },
  {
    ...applications[3]!,
    id: "p3",
    reference: "ENR-2043",
    status: { label: "Withdrawn", tone: "neutral" },
    nextStep: "View placement history",
  },
];
const waitlist: EnrollmentQueueRow[] = [
  {
    ...applications[0]!,
    id: "w1",
    reference: "WL-113",
    status: { label: "Offered", tone: "info" },
    nextStep: "Held seat expires Dec 7, 5 PM",
  },
  {
    ...applications[4]!,
    id: "w2",
    reference: "WL-114",
    status: { label: "Queued", tone: "neutral" },
    nextStep: "Await availability",
  },
];
const capacity: EnrollmentQueueRow[] = [
  {
    id: "c1",
    name: "Algebra I",
    reference: "Class · Grade 10",
    program: "Valor Academy",
    occupied: "23 / 24",
    held: "1",
    availability: "0",
    waiting: "3",
    status: { label: "Full", tone: "attention" },
    updated: "Dec 6",
  },
  {
    id: "c2",
    name: "AI & Digital Skills",
    reference: "4-session program",
    program: "Community adult learning",
    occupied: "16 / 25",
    held: "2",
    availability: "7",
    waiting: "0",
    status: { label: "Open", tone: "success" },
    updated: "Dec 6",
  },
  {
    id: "c3",
    name: "Math lab",
    reference: "After-school",
    program: "Enrichment",
    occupied: "9 / 12",
    held: "0",
    availability: "3",
    waiting: "0",
    status: { label: "Open", tone: "success" },
    updated: "Dec 6",
  },
];
const history: EnrollmentQueueRow[] = [
  {
    ...placements[2]!,
    id: "h1",
    status: { label: "Withdrawn", tone: "neutral" },
    nextStep: "Prior placement retained",
  },
  {
    ...placements[0]!,
    id: "h2",
    className: "Prior Class · Math essentials",
    status: { label: "Transferred", tone: "info" },
    nextStep: "New Class placement active",
  },
];
const views = [
  { id: "applications", label: "Applications", rows: applications },
  { id: "placements", label: "Placements", rows: placements },
  { id: "waitlist", label: "Waitlist and offers", rows: waitlist },
  { id: "capacity", label: "Capacity", rows: capacity },
  { id: "history", label: "Placement history", rows: history },
] as const;
function Operations({
  initial = "applications",
  reviewFirst = false,
}: {
  initial?: EnrollmentOperationsPageProps["selectedView"];
  reviewFirst?: boolean;
}) {
  const [selected, setSelected] = useState(initial);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("all");
  const [records, setRecords] = useState(applications);
  const [review, setReview] = useState<EnrollmentQueueRow | undefined>(reviewFirst ? applications[0] : undefined);
  const [decision, setDecision] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState("");
  const reviewCurrent = review && (records.find((row) => row.id === review.id) ?? review);
  const data: EnrollmentQueueView[] = views.map((view) => {
    const rows = view.id === "applications" ? records : view.rows;
    const filtered = rows.filter(
      (row) =>
        (view.id === "capacity" || mode === "all" || row.participation === mode) &&
        (row.name + " " + row.program + " " + (row.reference ?? "")).toLowerCase().includes(query.toLowerCase()),
    );
    return {
      id: view.id,
      label: view.label,
      state: { kind: "ready", data: filtered },
      query,
      onQueryChange: setQuery,
      filters: (
        <Field label="Participation">
          <Select value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="all">All types</option>
            <option value="Credit">Credit</option>
            <option value="Noncredit">Noncredit</option>
            <option value="Audit">Audit</option>
          </Select>
        </Field>
      ),
      onReview: (id) => {
        setReview(rows.find((row) => row.id === id));
        setDecision("");
        setResult("");
      },
      rowActions: [
        {
          id: "review",
          label: "Review record",
          allowed: (row) => !!row.reviewAllowed,
          onClick: (row) => {
            setReview(row);
            setDecision("");
            setResult("");
          },
        },
      ],
    };
  });
  return (
    <>
      <EnrollmentOperationsPage
        context="Central Community Learning · Fall 2026 · All authorized programs"
        state={{
          kind: "ready",
          data: {
            metrics: [
              {
                label: "Applications awaiting decision",
                value: records.filter((row) => row.status.label === "Submitted").length,
                hint: "Current authorized queue",
              },
              { label: "Active placements", value: 84 },
              { label: "Waitlisted", value: 12 },
              { label: "Unexpired holds", value: 4 },
            ],
            views: data,
          },
        }}
        selectedView={selected}
        onViewChange={(id) => {
          setSelected(id);
          setQuery("");
          setMode("all");
          setReview(undefined);
        }}
        review={
          reviewCurrent
            ? {
                title: reviewCurrent.name,
                photoSrc: reviewCurrent.photoSrc,
                subtitle: reviewCurrent.program,
                status: reviewCurrent.status,
                facts: [
                  { label: "Record", value: reviewCurrent.reference },
                  { label: "Class", value: reviewCurrent.className ?? "Not assigned" },
                  { label: "Participation", value: reviewCurrent.participation ?? "Not recorded" },
                  { label: "Updated", value: reviewCurrent.updated },
                ],
                onClose: () => setReview(undefined),
                content: (
                  <Stack>
                    {result && <Notice tone="success">{result}</Notice>}
                    <Notice tone="info">Application, consent, capacity and enrollment are independent records.</Notice>
                    {selected === "applications" && reviewCurrent.status.label === "Submitted" ? (
                      <Field label="Decision">
                        <Select value={decision} onChange={(event) => setDecision(event.target.value)}>
                          <option value="">Choose a decision</option>
                          <option value="Admitted">Admit</option>
                          <option value="Denied">Deny</option>
                          <option value="Waitlisted">Waitlist</option>
                          <option value="Deferred">Defer</option>
                        </Select>
                      </Field>
                    ) : (
                      <Panel title="Next step">
                        <p>{reviewCurrent.nextStep}</p>
                      </Panel>
                    )}
                  </Stack>
                ),
                actions: selected === "applications" && reviewCurrent.status.label === "Submitted" && (
                  <Button disabled={!decision} onClick={() => setConfirm(true)}>
                    Review decision
                  </Button>
                ),
              }
            : undefined
        }
      />
      <ActionDialog
        open={confirm}
        title="Record application decision"
        confirmLabel="Record decision"
        description="This records an application decision only; enrollment is a separate action."
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setRecords((previous) =>
            previous.map((row) =>
              row.id === reviewCurrent?.id
                ? {
                    ...row,
                    status: { label: decision, tone: decision === "Admitted" ? "success" : "neutral" },
                    nextStep: "Review enrollment requirements",
                  }
                : row,
            ),
          );
          setResult("Example decision recorded. Enrollment was not activated.");
          setConfirm(false);
        }}
      >
        <p>
          {reviewCurrent?.name} · {decision}. This records an application decision only.
        </p>
      </ActionDialog>
    </>
  );
}
export const ApplicationsVisualReview: Story = { render: () => <Operations /> };
export const ApplicationReview: Story = { render: () => <Operations reviewFirst /> };
export const PlacementsVisualReview: Story = { render: () => <Operations initial="placements" /> };
export const WaitlistVisualReview: Story = { render: () => <Operations initial="waitlist" /> };
export const CapacityVisualReview: Story = { render: () => <Operations initial="capacity" /> };
export const HistoryVisualReview: Story = { render: () => <Operations initial="history" /> };
export const ApplicationDecision: Story = {
  render: () => <Operations reviewFirst />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Decision" }), "Admitted");
    await userEvent.click(c.getByRole("button", { name: "Review decision" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Record application decision" })).getByRole("button", {
        name: "Record decision",
      }),
    );
    await expect(c.getByText("Example decision recorded. Enrollment was not activated.")).toBeVisible();
  },
};
export const Restricted: Story = {
  render: () => (
    <EnrollmentOperationsPage
      context="Workspace"
      state={{ kind: "restricted", message: "Enrollment operations are not authorized." }}
      selectedView="applications"
      onViewChange={() => undefined}
    />
  ),
};
