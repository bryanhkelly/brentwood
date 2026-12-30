import { useState, type ReactElement } from "react";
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
  type EnrollmentPlacementRow,
  type EnrollmentQueueRow,
  type EnrollmentQueueView,
} from "../index";
import { examplePortrait } from "./fixtures/example-record-images";
import { useExampleOperationForm } from "./fixtures/operation-form-example";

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
        context="Central Community Learning · Fall 2026 · All programs"
        state={{
          kind: "ready",
          data: {
            metrics: [
              {
                label: "Applications awaiting decision",
                value: records.filter((row) => row.status.label === "Submitted").length,
                hint: "Current queue",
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

const placementPages: EnrollmentPlacementRow[][] = [
  [
    {
      id: "class-enrollment-1",
      learner: "Maya Chen",
      classPlacement: { label: "Digital storytelling", href: "#class-digital" },
      state: "Active",
      mode: "Not for credit",
      deployment: { label: "After-school makers", href: "#deployment-pilot" },
    },
  ],
  [
    {
      id: "class-enrollment-2",
      learner: "Jordan Rivers",
      classPlacement: { label: "Family robotics", href: "#class-digital" },
      state: "Withdrawn",
      mode: "For credit",
      deployment: { label: "After-school makers", href: "#deployment-pilot" },
    },
  ],
];

const exampleRecords: Record<string, readonly [value: string, label: string][]> = {
  personId: [
    ["maya", "Maya Chen"],
    ["jordan", "Jordan Rivers"],
  ],
  classId: [
    ["digital", "Digital storytelling"],
    ["robotics", "Family robotics"],
  ],
  deploymentId: [["makers", "After-school makers"]],
  admissionOfferId: [["offer-1", "Maya Chen · After-school makers"]],
  repeatAuthorizationId: [["repeat-1", "Jordan Rivers · Family robotics"]],
  reservationId: [["hold-1", "Maya Chen · Digital storytelling · held until Dec 30, 2026"]],
  classEnrollmentId: [
    ["class-enrollment-1", "Maya Chen · Digital storytelling"],
    ["class-enrollment-2", "Jordan Rivers · Family robotics"],
  ],
  priorClassEnrollmentId: [["class-enrollment-2", "Jordan Rivers · Family robotics"]],
  cohortId: [["cohort-1", "Fall makers"]],
  enrollmentId: [["enrollment-1", "Maya Chen · After-school makers"]],
};
exampleRecords.targetClassId = exampleRecords.classId;

/** Every record is chosen by name: the caller supplies a control for each field that holds a record. */
function withRecordControls<D extends Record<string, unknown>>(form: ReturnType<typeof useExampleOperationForm<D>>) {
  // Filled for every record field below, which the page requires.
  const controls = {} as Record<keyof D & string, ReactElement<{ id?: string }>>;
  for (const key of Object.keys(form.draft) as (keyof D & string)[]) {
    const records = exampleRecords[key];
    if (!records) continue;
    controls[key] = (
      <Select
        value={String(form.draft[key] ?? "")}
        onChange={(event) => form.onDraftChange({ ...form.draft, [key]: event.target.value })}
      >
        <option value="">Choose from the list</option>
        {records.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    );
  }
  return { ...form, controls };
}

const participation = { personId: "", classId: "", creditMode: "noncredit" };
const offers = { admissionOfferId: "", repeatAuthorizationId: "" };

function PlacementOperations({ connected = true }: { connected?: boolean }) {
  const [page, setPage] = useState(0);
  const enroll = useExampleOperationForm(
    { ...participation, ...offers },
    { required: ["personId", "classId", "creditMode"], accepted: "Learner enrolled." },
  );
  const withdraw = useExampleOperationForm(
    { classEnrollmentId: "" },
    { required: ["classEnrollmentId"], accepted: "Class enrollment withdrawn." },
  );
  const apply = useExampleOperationForm({ deploymentId: "", personId: "" }, { required: ["deploymentId", "personId"] });
  const holdSeat = useExampleOperationForm({ ...participation, ...offers });
  const joinWaitlist = useExampleOperationForm(participation);
  const claimSeat = useExampleOperationForm({ reservationId: "", personId: "", creditMode: "noncredit", ...offers });
  const releaseSeat = useExampleOperationForm({ reservationId: "" });
  const transfer = useExampleOperationForm({ classEnrollmentId: "", targetClassId: "" });
  const authorizeRepeat = useExampleOperationForm({ priorClassEnrollmentId: "" });
  const openCohort = useExampleOperationForm({ deploymentId: "", code: "", title: "", capacity: "" });
  const joinCohort = useExampleOperationForm({ cohortId: "", enrollmentId: "" });
  const associateCohortClass = useExampleOperationForm({ cohortId: "", classId: "" });
  return (
    <EnrollmentOperationsPage
      title="Admissions and capacity"
      context="Applications, held seats, waitlists and enrollments for your classes."
      actions={
        <Button type="button" variant="secondary">
          Refresh
        </Button>
      }
      connected={connected}
      placements={{
        description: "Classes you and the learners you support are enrolled in.",
        state: { kind: "ready" },
        items: placementPages[page] ?? [],
        page: page + 1,
        onPreviousPage: page > 0 ? () => setPage(page - 1) : undefined,
        onNextPage: page < placementPages.length - 1 ? () => setPage(page + 1) : undefined,
      }}
      admissions={
        <Panel title="Admission review">
          <Notice>The application's admission queue renders here.</Notice>
        </Panel>
      }
      forms={{
        apply: withRecordControls(apply),
        enroll: withRecordControls(enroll),
        holdSeat: withRecordControls(holdSeat),
        joinWaitlist: withRecordControls(joinWaitlist),
        claimSeat: withRecordControls(claimSeat),
        releaseSeat: withRecordControls(releaseSeat),
        withdraw: withRecordControls(withdraw),
        transfer: withRecordControls(transfer),
        authorizeRepeat: withRecordControls(authorizeRepeat),
        openCohort: withRecordControls(openCohort),
        joinCohort: withRecordControls(joinCohort),
        associateCohortClass: withRecordControls(associateCohortClass),
      }}
    />
  );
}

/** Class enrollments, paged by cursor, with every enrollment command the workspace offers. */
export const PlacementCommands: Story = {
  render: () => <PlacementOperations />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Admissions and capacity" })).toBeVisible();
    await expect(canvas.getByText("Page 1")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Previous page" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByText("Page 2")).toBeVisible();
    await expect(canvas.getByRole("rowheader", { name: "Jordan Rivers" })).toBeVisible();
    const withdrawal = within(canvas.getByRole("form", { name: "Withdraw from a class" }));
    await userEvent.selectOptions(withdrawal.getByLabelText(/^Class enrollment/), "class-enrollment-2");
    await userEvent.click(withdrawal.getByRole("button", { name: "Withdraw" }));
    await expect(canvas.getByText("Class enrollment withdrawn.")).toBeVisible();
    // Nobody types a record id, and a held seat already names its learner.
    await expect(canvas.queryByLabelText(/\b(ID|reference)\b/)).toBeNull();
    const heldSeat = within(canvas.getByRole("form", { name: "Enroll from a held seat" }));
    await expect(heldSeat.queryByLabelText(/^Learner/)).toBeNull();
  },
};

export const PlacementCommandsWithoutSession: Story = {
  render: () => <PlacementOperations connected={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Sign in to continue")).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};
