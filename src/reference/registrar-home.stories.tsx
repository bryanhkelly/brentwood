import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  RegistrarDashboardPage,
  Drawer,
  Field,
  Inline,
  ProductIcon,
  ProductShell,
  RecordFacts,
  Select,
  Stack,
  Typography,
  Notice,
  Link,
  Panel,
  type DirectorySort,
} from "../index";
import { useExampleOperationForm } from "./fixtures/operation-form-example";
import { recordChoices } from "./fixtures/record-choices";

const meta = {
  title: "07 Product pages/Administration/Registrar dashboard",
  id: "07-reference-experiences-registrar-command-center",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
type Application = {
  id: string;
  name: string;
  program: string;
  received: string;
  status: "Awaiting review" | "Missing documents" | "Reviewed";
  detail: string;
};
const initial: Application[] = [
  {
    id: "A-101",
    name: "Alex Morgan",
    program: "Digital skills",
    received: "Dec 1",
    status: "Awaiting review",
    detail: "Required enrollment documents received.",
  },
  {
    id: "A-102",
    name: "Jordan Lee",
    program: "Creative problem solving",
    received: "Nov 29",
    status: "Missing documents",
    detail: "Required consent document is missing.",
  },
  {
    id: "A-103",
    name: "Maya Bennett",
    program: "Digital skills",
    received: "Nov 28",
    status: "Reviewed",
    detail: "Document review recorded; enrollment decision is separate.",
  },
  {
    id: "A-104",
    name: "Sam Rivera",
    program: "Career exploration",
    received: "Dec 2",
    status: "Awaiting review",
    detail: "Required enrollment documents received.",
  },
];
function RegistrarHome() {
  const [records, setRecords] = useState(initial),
    [filter, setFilter] = useState("all"),
    [query, setQuery] = useState("");
  const [sort, setSort] = useState<DirectorySort>({ column: "name", direction: "ascending" });
  const [opened, setOpened] = useState<string | null>(null),
    [notice, setNotice] = useState("");
  const record = records.find((r) => r.id === opened);
  const awaiting = records.filter((r) => r.status === "Awaiting review").length,
    missing = records.filter((r) => r.status === "Missing documents").length;
  const rows = records
    .filter(
      (r) =>
        (filter === "all" || r.status === filter) &&
        [r.name, r.program, r.id].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        (sort.column === "program" ? a.program.localeCompare(b.program) : a.name.localeCompare(b.name)) *
        (sort.direction === "ascending" ? 1 : -1),
    );
  return (
    <ProductShell
      groups={[
        {
          id: "records",
          label: "Registration",
          items: [
            {
              id: "overview",
              label: "Overview",
              href: "#registrar-overview",
              current: true,
              icon: <ProductIcon name="overview" />,
            },
            {
              id: "applications",
              label: "Applications",
              href: "#application-queue",
              icon: <ProductIcon name="evidence" />,
            },
          ],
        },
      ]}
      context={
        <div>
          <Typography as="div" variant="body">
            Community learning center
          </Typography>
          <Typography as="div" variant="caption" tone="muted">
            Registrar workspace
          </Typography>
        </div>
      }
    >
      <RegistrarDashboardPage
        metrics={[
          { label: "Applications received", value: records.length },
          { label: "Awaiting review", value: awaiting },
          { label: "Missing documents", value: missing },
        ]}
        rows={rows.map((row) => ({
          ...row,
          tone: row.status === "Missing documents" ? "attention" : row.status === "Reviewed" ? "success" : "neutral",
          openAllowed: true,
        }))}
        query={query}
        onQueryChange={setQuery}
        filters={
          <Field label="Review status">
            <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">All applications</option>
              <option>Awaiting review</option>
              <option>Missing documents</option>
              <option>Reviewed</option>
            </Select>
          </Field>
        }
        sort={sort}
        onSort={setSort}
        onOpen={setOpened}
        onClear={() => {
          setQuery("");
          setFilter("all");
        }}
        queueActions={
          <Inline>
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setFilter("Missing documents");
              }}
            >
              View missing documents
            </Button>
            <Button
              onClick={() => {
                setQuery("");
                setFilter("Awaiting review");
              }}
            >
              Review applications
            </Button>
          </Inline>
        }
        notice={
          notice && (
            <Notice tone="success" onDismiss={() => setNotice("")}>
              {notice}
            </Notice>
          )
        }
        overlays={
          <Drawer open={!!record} title={record?.name ?? "Application details"} onClose={() => setOpened(null)}>
            {record && (
              <Stack gap="relaxed">
                <RecordFacts
                  items={[
                    { label: "Application", value: record.id },
                    { label: "Program", value: record.program },
                    { label: "Received", value: record.received },
                    { label: "Review status", value: record.status },
                  ]}
                />
                <Typography as="h3" variant="subheading">
                  Document review
                </Typography>
                <Typography as="p" variant="body">
                  {record.detail}
                </Typography>
                {record.status === "Awaiting review" && (
                  <Button
                    onClick={() => {
                      setRecords((prev) =>
                        prev.map((r) =>
                          r.id === record.id
                            ? {
                                ...r,
                                status: "Reviewed",
                                detail: "Document review recorded; enrollment decision is separate.",
                              }
                            : r,
                        ),
                      );
                      setOpened(null);
                      setFilter("all");
                      setNotice("Example document review recorded.");
                    }}
                  >
                    Record document review
                  </Button>
                )}
                {record.status === "Missing documents" && (
                  <Notice tone="attention">Resolve the missing document before recording review.</Notice>
                )}
                <Typography as="p" variant="caption" tone="muted">
                  Document review does not approve or enroll an applicant.
                </Typography>
              </Stack>
            )}
          </Drawer>
        }
      />
    </ProductShell>
  );
}
export const Interactive: Story = {
  render: () => <RegistrarHome />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Registrar home");
    const table = () => within(canvas.getByRole("table", { name: "Enrollment applications" }));
    await userEvent.click(canvas.getByRole("button", { name: "View missing documents" }));
    await expect(table().getByText("Jordan Lee")).toBeVisible();
    await expect(table().queryByText("Alex Morgan")).not.toBeInTheDocument();
    await userEvent.click(table().getByRole("button", { name: "Open Jordan Lee" }));
    await expect(
      within(canvas.getByRole("dialog", { name: "Jordan Lee" })).queryByRole("button", {
        name: "Record document review",
      }),
    ).not.toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("button", { name: "Review applications" }));
    await userEvent.click(table().getByRole("button", { name: "Open Alex Morgan" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Alex Morgan" })).getByRole("button", {
        name: "Record document review",
      }),
    );
    await expect(canvas.getByText("Example document review recorded.")).toBeVisible();
    const row = table().getByRole("row", { name: /Alex Morgan/ });
    await expect(within(row).getByText("Reviewed", { exact: true })).toBeVisible();
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search applications" }), "no match");
    await expect(canvas.getByText("No matching applications")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear filters" }));
    await expect(table().getByText("Alex Morgan")).toBeVisible();
  },
};
export const VisualReview: Story = { render: () => <RegistrarHome /> };

function StudentInformationSystem({ learner = false, operationMissing = false }) {
  const createYear = useExampleOperationForm(
    { name: "", startsOn: "", endsOn: "" },
    { required: ["name", "startsOn", "endsOn"], accepted: "Academic year created." },
  );
  const checkEligibility = useExampleOperationForm(
    { studentRecordId: "", requirementId: "" },
    { required: ["studentRecordId", "requirementId"], accepted: "Eligibility read complete." },
  );
  const createTerm = useExampleOperationForm({ academicYearId: "", name: "", startsOn: "", endsOn: "" });
  const createStudent = useExampleOperationForm({ personId: "", studentNumber: "" });
  const placeStudent = useExampleOperationForm({
    studentRecordId: "",
    enrollmentId: "",
    academicYearId: "",
    gradeLevel: "",
    validFrom: "",
    validTo: "",
  });
  const adoptGrade = useExampleOperationForm({ studentRecordId: "", outcomeId: "", termId: "", priorGradeId: "" });
  const awardCredit = useExampleOperationForm({ officialGradeId: "", credits: "", subject: "" });
  const recordGraduation = useExampleOperationForm({
    studentRecordId: "",
    requirementId: "",
    decision: "",
    priorDecisionId: "",
  });
  return (
    <RegistrarDashboardPage
      records={{
        links: { attendanceHref: "#attendance", servicesHref: "#student-services" },
        operationMissing,
        learnerFilter: learner ? { clearHref: "#registrar" } : undefined,
        placements: { kind: "ready" },
        placementItems: [
          {
            id: "class-enrollment-1",
            classPlacement: { label: "class-digital", href: "#class-digital" },
            deployment: { label: "deployment-pilot", href: "#deployment-pilot" },
            enrollment: "enrollment-1",
            state: "active",
            mode: "credit",
          },
        ],
        placementsIncomplete: true,
        students: { kind: "ready" },
        studentItems: [
          {
            id: "student-1",
            studentNumber: "S-1042",
            person: "Alex Morgan",
            records: <Link href="#records">Records for student S-1042</Link>,
            status: "active",
          },
        ],
        admissions: (
          <Panel title="Admission review">
            <Notice>The application's admission queue renders here.</Notice>
          </Panel>
        ),
        reportCards: (
          <Panel title="Report cards">
            <Notice>The application's report card administration renders here.</Notice>
          </Panel>
        ),
        schoolOperations: (
          <Panel title="School operations">
            <Notice>The application's school operations render here.</Notice>
          </Panel>
        ),
        fieldTripsHref: "#field-trips",
        enrichmentHref: "#enrichment",
        schoolYearHref: "#school-years",
        courseChangesHref: "#course-changes",
        recordsTransferHref: "#records-transfer",
        credentialDeliveryHref: "#credential-delivery",
        healthReviewHref: "#health-review",
        diplomaHref: "#diplomas",
        transcripts: { kind: "ready" },
        transcriptItems: [
          {
            id: "transcript-1",
            issued: "Dec 1, 2026 · 9:00 AM",
            student: "S-1042",
            supersedes: "Initial issuance",
            snapshot: <Typography>Credit: 3.0 · Digital skills</Typography>,
          },
        ],
        issuance: { availability: "incomplete" },
        forms: {
          createYear,
          createTerm: { ...createTerm, choices: { academicYearId: recordChoices.schoolYears } },
          createStudent: { ...createStudent, choices: { personId: recordChoices.learners } },
          placeStudent: {
            ...placeStudent,
            choices: {
              studentRecordId: recordChoices.students,
              enrollmentId: recordChoices.enrollments,
              academicYearId: recordChoices.schoolYears,
            },
          },
          adoptGrade: {
            ...adoptGrade,
            choices: {
              studentRecordId: recordChoices.students,
              outcomeId: recordChoices.releasedGrades,
              termId: recordChoices.terms,
            },
          },
          awardCredit: { ...awardCredit, choices: { officialGradeId: recordChoices.officialGrades } },
          checkEligibility: {
            ...checkEligibility,
            choices: {
              studentRecordId: recordChoices.students,
              requirementId: recordChoices.graduationRequirements,
            },
            decision: { eligible: false, fulfilled: 2, required: 3 },
          },
          recordGraduation: {
            ...recordGraduation,
            choices: {
              studentRecordId: recordChoices.students,
              requirementId: recordChoices.graduationRequirements,
            },
          },
        },
      }}
    />
  );
}

/** The student information system: placements, academic students, transcripts and registrar commands. */
export const StudentRecords: Story = {
  render: () => <StudentInformationSystem />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Student information system" })).toBeVisible();
    await expect(canvas.getByText("School operations")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Field trips" })).toBeVisible();
    await expect(canvas.getByText(/There are more classes than are shown here/)).toBeVisible();
    await expect(canvas.getByText(/too many student records to list here/)).toBeVisible();
    await userEvent.click(canvas.getByText("View transcript"));
    await expect(canvas.getByText("Credit: 3.0 · Digital skills")).toBeVisible();
    const check = within(canvas.getByRole("form", { name: "Check if a student can graduate" }));
    await userEvent.selectOptions(check.getByRole("combobox", { name: /^Student/ }), "student-1");
    await userEvent.selectOptions(check.getByRole("combobox", { name: /requirement/i }), "requirement-1");
    await userEvent.click(check.getByRole("button", { name: "Check eligibility" }));
    await expect(canvas.getByText("Eligibility read complete.")).toBeVisible();
    await expect(canvas.getByText(/2 of 3/)).toBeVisible();
    await expect(canvas.getByText("Not eligible")).toBeVisible();
  },
};

export const StudentRecordsForOneLearner: Story = {
  render: () => <StudentInformationSystem learner operationMissing />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Show every loaded record" })).toBeVisible();
    await expect(canvas.getByText(/Choose a workspace to see student records/)).toBeVisible();
  },
};
