import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SurveyInvitationPage, type PageCommandState, type SurveyAnswer, type SurveyResponseField } from "../index";

const meta = { title: "07 Product pages/Shared/Survey response", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [response, setResponse] = useState("");
  return (
    <SurveyInvitationPage
      title="Workshop feedback"
      question="What helped you learn?"
      open
      savedResponse={response}
      onSubmit={setResponse}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };

export const RedeemedInvitation: Story = {
  render: () => (
    <SurveyInvitationPage
      title="Workshop feedback"
      question="What helped you learn?"
      open
      savedResponse="Useful practice."
      singleSubmission
      onSubmit={() => {}}
    />
  ),
};

const fields: SurveyResponseField[] = [
  { id: "q1", prompt: "How useful was the workshop?", required: true, kind: "rating", min: 1, max: 5 },
  { id: "q2", prompt: "Would you attend again?", required: true, kind: "boolean" },
  {
    id: "q3",
    prompt: "Which sessions did you attend?",
    required: false,
    kind: "multiple_choice",
    options: ["Morning", "Afternoon"],
  },
  { id: "q4", prompt: "Anything else?", required: false, kind: "text" },
];

function Questionnaire({ failFirst = false }: { failFirst?: boolean }) {
  const [answers, setAnswers] = useState<Record<string, SurveyAnswer>>({});
  const [prepared, setPrepared] = useState(false);
  const [received, setReceived] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [submission, setSubmission] = useState<PageCommandState>({ kind: "idle" });
  return (
    <SurveyInvitationPage
      presentation="questionnaire"
      notificationsHref="#notifications"
      invitation={{ kind: "ready" }}
      status={received ? "received" : "open"}
      mode="anonymous"
      fields={fields}
      answers={answers}
      onAnswerChange={(id, value) => {
        const next = { ...answers };
        if (value === undefined) delete next[id];
        else next[id] = value;
        setAnswers(next);
      }}
      prepared={prepared}
      complete={fields.every((field) => !field.required || answers[field.id] !== undefined)}
      submission={submission}
      onSubmit={() => {
        setPrepared(true);
        setAttempts(attempts + 1);
        if (failFirst && attempts === 0)
          setSubmission({
            kind: "failed",
            detail: "Submission could not be confirmed. Retry the same answers rather than starting another response.",
          });
        else setReceived(true);
      }}
    />
  );
}

/** Answer the visible questions, retry an unconfirmed submission with the same answers, then see the receipt. */
export const IssuedQuestionnaire: Story = {
  render: () => <Questionnaire failFirst />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Submit response" })).toBeDisabled();
    await userEvent.type(canvas.getByRole("spinbutton", { name: "How useful was the workshop?" }), "4");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Would you attend again?" }), "true");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Morning" }));
    await userEvent.click(canvas.getByRole("button", { name: "Submit response" }));
    await expect(canvas.getByText(/Submission could not be confirmed\./)).toBeVisible();
    await expect(canvas.getByRole("spinbutton", { name: "How useful was the workshop?" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Retry submission" }));
    await expect(canvas.getByText("Response received.")).toBeVisible();
  },
};

export const ConsentRequired: Story = {
  render: () => (
    <SurveyInvitationPage
      presentation="questionnaire"
      notificationsHref="#notifications"
      invitation={{ kind: "ready" }}
      status="consent-required"
    />
  ),
};

export const InvalidInvitationLink: Story = {
  render: () => (
    <SurveyInvitationPage
      presentation="questionnaire"
      notificationsHref="#notifications"
      invalidLink
      invitation={{ kind: "ready" }}
    />
  ),
};

export const InvitationLoading: Story = {
  render: () => (
    <SurveyInvitationPage
      presentation="questionnaire"
      notificationsHref="#notifications"
      invitation={{ kind: "loading", message: "Loading your invitation." }}
    />
  ),
};
