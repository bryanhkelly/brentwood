import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ProgramStudioPage } from "../index";
import { ProgramStudioExample, programAudienceBands } from "./fixtures/program-studio-example";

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
