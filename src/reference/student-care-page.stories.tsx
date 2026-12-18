import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, within } from "storybook/test";
import {
  Panel,
  PersonalStudentCarePage,
  StaffStudentCarePage,
  type PageCommandState,
  type StudentCareRecord,
  type StudentSupportPlanDraft,
} from "../index";

const meta = { title: "07 Product pages/Shared/Student care", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return <PersonalStudentCarePage status={flag ? "requested" : "none"} onRequest={() => setFlag(true)} />;
}

export const Reference: Story = { render: () => <Example /> };

const learnerRecords: StudentCareRecord[] = [
  { id: "plan", typeLabel: "Intervention / support plan", stateLabel: "active" },
];

/** The learner's support and wellbeing page with host safety reporting and record status. */
export const Support: Story = {
  render: () => (
    <PersonalStudentCarePage
      audience="learner"
      backHref="#learning"
      safetyReport={<Panel title="Report a safety concern">Host reporting form.</Panel>}
      records={{ state: { kind: "ready" }, items: learnerRecords }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Support and wellbeing", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Back to My Learning" })).toHaveAttribute("href", "#learning");
    await expect(canvas.getByRole("heading", { name: "Get help" })).toBeVisible();
    await expect(canvas.getByText("Intervention / support plan")).toBeVisible();
    await expect(canvas.queryByText("Restricted details")).not.toBeInTheDocument();
  },
};

/** A family member without an authorized dependent context sees how to select one. */
export const FamilyWithoutContext: Story = {
  render: () => <PersonalStudentCarePage audience="family" backHref="#family" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Back to Family" })).toBeVisible();
    await expect(
      canvas.getByText("Select your authorized dependent context and operation to view available record status."),
    ).toBeVisible();
  },
};

const emptyPlan: StudentSupportPlanDraft = { focus: "", goal: "", strategy: "", review: "" };

function StaffExample() {
  const [draft, setDraft] = useState(emptyPlan);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [records, setRecords] = useState<StudentCareRecord[]>([
    {
      id: "case-1",
      typeLabel: "Restricted safeguarding case",
      stateLabel: "triaged",
      caseHref: "#student-services/safeguarding/case-1",
      details: [{ label: "category", value: "welfare" }],
    },
  ]);
  const errors = {
    ...(draft.focus ? {} : { focus: "Choose an intervention area." }),
    ...(draft.goal.trim() ? {} : { goal: "Enter the support goal." }),
    ...(draft.strategy.trim() ? {} : { strategy: "Enter the planned intervention." }),
    ...(draft.review ? {} : { review: "Enter the proposed review date and time." }),
  };
  return (
    <StaffStudentCarePage
      backHref="#teaching/classes/digital?view=roster"
      participant={{ state: { kind: "ready" }, name: "Alex Morgan" }}
      safetyReport={<Panel title="Report a safety concern">Host reporting form.</Panel>}
      commands={{
        supportPlan: {
          draft,
          onDraftChange: (next) => {
            setDraft(next);
            setCommand({ kind: "idle" });
          },
          errors,
          dirty: draft !== emptyPlan,
          command,
          onSubmit: () => {
            setCommand({
              kind: "accepted",
              detail:
                "The server accepted the record. This is not confirmation of a referral, external report, medical clearance, or follow-up.",
            });
            setRecords((current) => [
              ...current,
              { id: "plan-2", typeLabel: "Intervention / support plan", stateLabel: "active", details: [] },
            ]);
          },
        },
      }}
      records={{ state: { kind: "ready" }, items: records }}
    />
  );
}

/** A staff member records a support plan for one roster participant and sees the authorized records. */
export const StaffWorkspace: Story = {
  render: () => <StaffExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Student support and safety", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Alex Morgan", level: 2 })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Create support plan" }));
    await expect(await canvas.findAllByText("Enter the support goal.")).not.toHaveLength(0);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Intervention area/ }), "academic");
    await userEvent.type(canvas.getByRole("textbox", { name: /Support goal/ }), "Complete weekly practice.");
    await userEvent.type(canvas.getByRole("textbox", { name: /Planned intervention/ }), "Weekly check-in.");
    const review = canvasElement.querySelector<HTMLInputElement>('input[type="datetime-local"]');
    if (!review) throw new Error("Review date field missing");
    fireEvent.change(review, { target: { value: "2027-01-15T10:00" } });
    await userEvent.click(canvas.getByRole("button", { name: "Create support plan" }));
    await expect(await canvas.findByText(/The server accepted the record\./)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Create support plan" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: /Open restricted case/ })).toHaveAttribute(
      "href",
      "#student-services/safeguarding/case-1",
    );
  },
};

/** The roster did not return the person. */
export const StaffParticipantUnavailable: Story = {
  render: () => <StaffStudentCarePage backHref="#sessions/morning" participant={{ state: { kind: "ready" } }} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Participant unavailable")).toBeVisible();
  },
};
