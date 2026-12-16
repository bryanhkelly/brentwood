import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  Notice,
  PageFrame,
  PageHeader,
  Questionnaire,
  QuestionResponseSummary,
  Stack,
  StatusBadge,
  Surface,
  Typography,
  type QuestionDefinition,
  type QuestionResponseValue,
} from "../index";

const meta = { title: "06 Page archetypes/Assessment", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const options = ["Check the original source", "Forward the message immediately", "Rely on the number of shares"];
const questions: readonly QuestionDefinition[] = [
  {
    id: "first-action",
    number: "1",
    title: "What should you do before sharing an unfamiliar claim?",
    required: true,
    points: 5,
    response: {
      kind: "single-choice",
      options: options.map((option, index) => ({ id: String(index), label: option })),
    },
  },
  {
    id: "reasoning",
    number: "2",
    title: "Explain your reasoning",
    instructions: "Describe how you would evaluate the source and supporting evidence.",
    required: true,
    points: 5,
    response: { kind: "long-text", rows: 5 },
  },
];

function AssessmentExample() {
  const [responses, setResponses] = useState<Record<string, QuestionResponseValue>>({});
  const [review, setReview] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const errors = Object.fromEntries(
    questions.flatMap((question) =>
      String(responses[question.id] ?? "").trim() ? [] : [[question.id, "Answer both questions before submitting."]],
    ),
  );
  return (
    <PageFrame width="reading" aria-labelledby="assessment-title">
      <PageHeader
        titleId="assessment-title"
        title="Information evaluation"
        subtitle="Digital information skills · Knowledge check"
        actions={
          <StatusBadge tone={submitted ? "success" : "neutral"}>{submitted ? "Submitted" : "In progress"}</StatusBadge>
        }
      />
      <Stack gap="relaxed" className="mt-6">
        <Questionnaire
          title="Information evaluation knowledge check"
          experience="knowledge-check"
          delivery="single-page"
          questions={questions}
          responses={responses}
          onResponseChange={(id, value) => setResponses((current) => ({ ...current, [id]: value }))}
          errors={errors}
          showProgress
          assessment={{
            presentation: "formative",
            facts: [
              { label: "Questions", value: "2" },
              { label: "Feedback", value: "Application-controlled" },
            ],
          }}
          review={review}
          onReviewChange={setReview}
          submitted={submitted}
          onSubmit={() => setConfirm(true)}
          completion={
            <>
              <Notice tone="success">Example assessment submitted.</Notice>
              <Surface tone="panel" padding="relaxed">
                <Stack>
                  <Typography as="h2" variant="section">
                    Submitted responses
                  </Typography>
                  <QuestionResponseSummary questions={questions} responses={responses} label="Responses" />
                  <Typography as="p" variant="body" tone="muted">
                    Responses are recorded for review. No score or credit is implied by submission.
                  </Typography>
                </Stack>
              </Surface>
            </>
          }
          confirmation={
            <ActionDialog
              title="Submit assessment"
              description="Confirm your two responses. This example becomes read-only after submission."
              open={confirm}
              confirmLabel="Submit responses"
              onClose={() => setConfirm(false)}
              onConfirm={() => {
                setConfirm(false);
                setSubmitted(true);
              }}
            >
              <QuestionResponseSummary questions={questions} responses={responses} label="Review responses" />
            </ActionDialog>
          }
        />
        <Typography as="p" variant="caption" tone="muted">
          Fictional local attempt. Scoring, review and submission policies belong to the application.
        </Typography>
      </Stack>
    </PageFrame>
  );
}

export const Interactive: Story = {
  render: () => <AssessmentExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    await expect(canvas.getAllByText("Answer both questions before submitting.").length).toBeGreaterThan(0);
    await expect(canvas.getByText("Correct the following before continuing").parentElement).toHaveFocus();
    await userEvent.click(
      canvas.getByRole("link", {
        name: /What should you do before sharing an unfamiliar claim\?: Answer both questions/,
      }),
    );
    await expect(canvasElement.querySelector("#question-container-first-action")).toHaveFocus();
    await userEvent.click(canvas.getByRole("radio", { name: options[0] }));
    await userEvent.type(
      canvas.getByRole("textbox", { name: /Explain your reasoning/ }),
      "Compare the claim with independent evidence.",
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("2 of 2 responses completed");
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    await expect(canvas.getByText("Review your responses")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Submit responses" }));
    let dialog = within(canvas.getByRole("dialog", { name: "Submit assessment" }));
    await userEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await userEvent.click(canvas.getByRole("button", { name: "Edit responses" }));
    await expect(canvas.getByRole("radio", { name: options[0] })).toBeChecked();
    await expect(canvas.getByRole("textbox", { name: /Explain your reasoning/ })).toHaveValue(
      "Compare the claim with independent evidence.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    await userEvent.click(canvas.getByRole("button", { name: "Submit responses" }));
    dialog = within(canvas.getByRole("dialog", { name: "Submit assessment" }));
    await userEvent.click(dialog.getByRole("button", { name: "Submit responses" }));
    await expect(canvas.getByText("Example assessment submitted.")).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Submitted responses" })).toBeVisible();
    await expect(canvas.queryByRole("textbox")).not.toBeInTheDocument();
  },
};

export const VisualReview: Story = { render: () => <AssessmentExample /> };
