import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ProgramStudioPage } from "../index";
import {
  ProgramStudioExample,
  filledProgramRules,
  programAudienceBands,
  programEligibilityKinds,
  programVerifications,
} from "./fixtures/program-studio-example";

const meta = {
  title: "07 Product pages/Administration/Program Studio",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** A new program from a blueprint: start, who it's for, then what learners earn. */
export const Interactive: Story = {
  render: () => <ProgramStudioExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Program Studio" })).toBeVisible();
    await expect(canvas.getByText("New program")).toBeVisible();
    await expect(canvas.getByRole("list", { name: "Program setup steps" })).toBeVisible();

    // A name is needed before continuing.
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.getAllByText("Name the program.").length).toBeGreaterThan(0);

    await userEvent.click(canvas.getByRole("radio", { name: "After-school enrichment" }));
    await userEvent.type(canvas.getByRole("textbox", { name: /Program name/ }), "Riverbend Explorers");
    await userEvent.type(canvas.getByRole("textbox", { name: /Description/ }), "Hands-on science after school.");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Who it's for" })).toBeVisible());

    // The blueprint's suggestions are filled in and explained.
    await expect(canvas.getByRole("checkbox", { name: /Grades 3–5/ })).toBeChecked();
    await expect(canvas.getAllByText("Suggested by After-school enrichment.").length).toBeGreaterThan(0);

    // A cutoff date is asked for only when age is measured on one.
    await expect(canvas.queryByLabelText(/Cutoff date/)).toBeNull();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Age is measured" }), "cutoff_date");
    await expect(canvas.getByLabelText(/Cutoff date/)).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/Cutoff date/), "2027-09-01");
    await userEvent.click(canvas.getByRole("button", { name: "Save who it's for" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "What learners earn" })).toBeVisible());

    // Saying yes to credit needs at least one kind of credit.
    await userEvent.click(within(canvas.getByRole("group", { name: "Credit" })).getByRole("radio", { name: "Yes" }));
    await userEvent.click(
      within(canvas.getByRole("group", { name: "Certificates" })).getByRole("radio", { name: "No" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save what learners earn" }));
    await expect(canvas.getAllByText("Choose at least one kind of credit.").length).toBeGreaterThan(0);
  },
};

/** Credit details: who awards it and how many units, with messages on the credential's own fields. */
export const IssuersFromList: Story = {
  render: () => <ProgramStudioExample existing initialStep="outcomes" withIssuers />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const credit = canvas.getByRole("group", { name: "Credit" });
    await userEvent.click(within(credit).getByRole("radio", { name: "Yes" }));
    await userEvent.click(within(credit).getByRole("checkbox", { name: "High school credit" }));
    // Not listed yet: the issuer is named in words.
    const issuer = within(credit).getByRole("combobox", { name: /Who awards it/ });
    await expect(issuer).toHaveValue("");
    await expect(within(credit).getByRole("textbox", { name: /Who awards it/ })).toBeVisible();
    // A listed organization needs no name.
    await userEvent.selectOptions(issuer, "org-prairie-hs");
    await expect(within(credit).queryByRole("textbox", { name: /Who awards it/ })).toBeNull();
  },
};

export const Outcomes: Story = {
  render: () => <ProgramStudioExample existing initialStep="outcomes" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Riverbend Explorers")).toBeVisible();
    const credit = canvas.getByRole("group", { name: "Credit" });
    await userEvent.click(within(credit).getByRole("radio", { name: "Yes" }));
    await userEvent.click(within(credit).getByRole("checkbox", { name: "High school credit" }));
    await expect(within(credit).getByRole("textbox", { name: /Who awards it/ })).toBeVisible();
    // A diploma is a certificate offered only with credit.
    const certificate = canvas.getByRole("group", { name: "Certificates" });
    await userEvent.click(within(certificate).getByRole("radio", { name: "Yes" }));
    await expect(within(certificate).getByRole("checkbox", { name: "Diploma" })).toBeVisible();
    await userEvent.click(within(certificate).getByRole("checkbox", { name: "Certificate of completion" }));

    await userEvent.click(canvas.getByRole("button", { name: "Save what learners earn" }));
    await expect(canvas.getByText("Say who awards it.")).toBeVisible();
    await expect(canvas.getByText("Say what learners must complete.")).toBeVisible();

    // Answering no removes credit and the credentials that need it.
    await userEvent.click(within(credit).getByRole("radio", { name: "No" }));
    await expect(within(credit).queryByRole("checkbox", { name: "High school credit" })).toBeNull();
    await expect(within(certificate).queryByRole("checkbox", { name: "Diploma" })).toBeNull();
  },
};

/** Rules, empty: attendance is required, and each further condition needs a kind, a description and a check. */
export const Rules: Story = {
  render: () => <ProgramStudioExample existing initialStep="rules" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Rules" })).toBeVisible();
    await expect(canvas.getByText(/staff screening for programs with minors, are listed at Review/)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Save rules" }));
    await expect(canvas.getAllByText("Choose how attendance is taken.").length).toBeGreaterThan(0);

    await userEvent.click(canvas.getByRole("radio", { name: "Each session" }));
    const enroll = canvas.getByRole("group", { name: "Who else may enroll" });
    await userEvent.click(within(enroll).getByRole("button", { name: "Add a condition" }));
    const condition = within(enroll).getByRole("group", { name: "Condition 1" });
    await userEvent.click(canvas.getByRole("button", { name: "Save rules" }));
    await expect(within(condition).getByText("Choose a kind.")).toBeVisible();
    await expect(within(condition).getByText("Describe the condition.")).toBeVisible();

    await userEvent.selectOptions(within(condition).getByRole("combobox", { name: /Kind/ }), "residency");
    await userEvent.type(within(condition).getByRole("textbox", { name: /Condition/ }), "Lives in the district.");
    await userEvent.selectOptions(within(condition).getByRole("combobox", { name: /How it's checked/ }), "document");
    await userEvent.click(canvas.getByRole("button", { name: "Save rules" }));
    await waitFor(() => expect(canvas.getByText("Saved.")).toBeVisible());
  },
};

/** Rules answered, with two further enrollment conditions; at most ten conditions may be added. */
export const RulesFilled: Story = {
  render: () => <ProgramStudioExample existing initialStep="rules" initialRules={filledProgramRules} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Daily sign-in and sign-out" })).toBeChecked();
    await expect(canvas.getByRole("textbox", { name: /Minimum attendance/ })).toHaveValue("80");
    await expect(canvas.getByRole("checkbox", { name: /Curriculum must be approved/ })).toBeChecked();
    const enroll = canvas.getByRole("group", { name: "Who else may enroll" });
    await expect(within(enroll).getByRole("group", { name: "Condition 2" })).toBeVisible();

    await userEvent.click(within(enroll).getByRole("button", { name: "Remove condition 1" }));
    await expect(within(enroll).queryByRole("group", { name: "Condition 2" })).toBeNull();
    await expect(within(enroll).getByRole("textbox", { name: /Condition/ })).toHaveValue(
      "Finished Riverbend Explorers: First Steps.",
    );

    const add = within(enroll).getByRole("button", { name: "Add a condition" });
    for (let count = 1; count < 10; count += 1) await userEvent.click(add);
    await expect(within(enroll).getByRole("group", { name: "Condition 10" })).toBeVisible();
    await expect(add).toBeDisabled();
  },
};

const rulesSteps = [
  { id: "start", title: "Start from", status: "complete" },
  { id: "audience", title: "Who it's for", status: "complete" },
  { id: "outcomes", title: "What learners earn", status: "complete" },
  { id: "rules", title: "Rules", status: "current" },
] as const;

/** A failed save: messages on the fields and on one condition's own fields. */
export const RulesErrors: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={rulesSteps}
      onStepChange={() => undefined}
      step={{
        kind: "rules",
        eligibilityKinds: programEligibilityKinds,
        verifications: programVerifications,
        eligibilityErrors: { 1: { kind: "Choose a kind.", verification: "Choose how it's checked." } },
        form: {
          draft: {
            ...filledProgramRules,
            minimumAttendancePercent: "120",
            eligibility: [
              filledProgramRules.eligibility[0]!,
              { kind: "", description: "Finished First Steps.", verification: "" },
            ],
          },
          onDraftChange: () => undefined,
          serverErrors: {
            minimumAttendancePercent: "Enter a whole number from 1 to 100.",
            eligibility: "Some conditions need more details.",
          },
          command: { kind: "failed", detail: "The rules couldn't be saved. Check the highlighted answers." },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/The rules couldn't be saved/)).toBeVisible();
    await expect(canvas.getByText("Enter a whole number from 1 to 100.")).toBeVisible();
    await expect(canvas.getByText("Some conditions need more details.")).toBeVisible();
    const second = canvas.getByRole("group", { name: "Condition 2" });
    await expect(within(second).getByText("Choose a kind.")).toBeVisible();
    await expect(within(second).getByText("Choose how it's checked.")).toBeVisible();
    await expect(within(canvas.getByRole("group", { name: "Condition 1" })).queryByText("Choose a kind.")).toBeNull();
  },
};

/** Answers an organization's blueprint fixed can't be changed, and the page says why. */
export const RulesLocked: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Workforce Ready"
      steps={rulesSteps}
      onStepChange={() => undefined}
      step={{
        kind: "rules",
        eligibilityKinds: programEligibilityKinds,
        verifications: programVerifications,
        rules: {
          attendanceStyle: { kind: "locked", source: "Adult workforce training" },
          eligibility: { kind: "locked", source: "Adult workforce training" },
          minimumAttendancePercent: { kind: "defaulted", source: "Adult workforce training" },
        },
        form: {
          draft: { ...filledProgramRules, attendanceStyle: "per_session" },
          onDraftChange: () => undefined,
          command: { kind: "idle" },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Set by Adult workforce training; it can't be changed here.").length).toBe(2);
    await expect(canvas.getByText("Suggested by Adult workforce training.")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Daily sign-in and sign-out" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Add a condition" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Remove condition 1" })).toBeDisabled();
    await expect(canvas.getByRole("textbox", { name: /Minimum attendance/ })).toBeEnabled();
  },
};

/** A published version's rules are read only. */
export const RulesPublished: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={rulesSteps}
      onStepChange={() => undefined}
      step={{
        kind: "rules",
        eligibilityKinds: [],
        verifications: [],
        locked: "This version is published. Start a new version to change its rules.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Start a new version to change its rules/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Save rules" })).toBeNull();
  },
};

/** A blueprint answered the whole step: it opens as a summary until the person changes it. */
export const AnsweredByBlueprint: Story = {
  render: () => <ProgramStudioExample existing initialStep="audience" answeredByBlueprint />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/After-school enrichment answered this step/)).toBeVisible();
    await expect(canvas.getByText("Grades K–2, Grades 3–5, Grades 6–8")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change answers" }));
    await expect(canvas.getByRole("checkbox", { name: /Grades 6–8/ })).toBeChecked();
  },
};

/** Fields an organization's blueprint fixed can't be changed, and the page says why. */
export const LockedFields: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Workforce Ready"
      steps={[
        { id: "start", title: "Start from", status: "complete" },
        { id: "audience", title: "Who it's for", status: "current" },
        { id: "outcomes", title: "What learners earn", status: "upcoming" },
      ]}
      onStepChange={() => undefined}
      step={{
        kind: "audience",
        bands: programAudienceBands,
        rules: {
          audience: { kind: "locked", source: "Adult workforce training" },
          adultBands: { kind: "defaulted", source: "Adult workforce training" },
        },
        form: {
          draft: {
            audience: "adults",
            minorBasis: "grade",
            minorBands: [],
            adultBands: ["adult_core"],
            customMinAge: "",
            customMaxAge: "",
            ageMeasuredOn: "enrollment_date",
            ageCutoffDate: "",
            familyParticipation: "none",
            ageExceptionsAllowed: false,
          },
          onDraftChange: () => undefined,
          command: { kind: "idle" },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Set by Adult workforce training; it can't be changed here.")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Both" })).toBeDisabled();
    await expect(canvas.queryByRole("group", { name: "Children and teens" })).toBeNull();
  },
};

/** A published version: its answers are read only. */
export const Published: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={[
        { id: "start", title: "Start from", status: "complete" },
        { id: "audience", title: "Who it's for", status: "complete" },
        { id: "outcomes", title: "What learners earn", status: "current" },
      ]}
      onStepChange={() => undefined}
      step={{
        kind: "outcomes",
        credentialTypes: [],
        unitTypes: [],
        locked: "This version is published. Start a new version to change what learners earn.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/This version is published/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Save what learners earn" })).toBeNull();
  },
};

export const Loading: Story = {
  render: () => (
    <ProgramStudioPage
      steps={[{ id: "start", title: "Start from", status: "current" }]}
      onStepChange={() => undefined}
      state={{ kind: "loading" }}
      step={{ kind: "start", blueprints: [] }}
    />
  ),
};

export const LoadFailed: Story = {
  render: () => (
    <ProgramStudioPage
      steps={[{ id: "start", title: "Start from", status: "current" }]}
      onStepChange={() => undefined}
      state={{ kind: "error", message: "The program couldn't be loaded." }}
      onRetry={() => undefined}
      step={{ kind: "start", blueprints: [] }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("The program couldn't be loaded.")).toBeVisible();
  },
};
