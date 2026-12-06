import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  Field,
  PageFrame,
  PageHeader,
  RecordFacts,
  SelectionCard,
  Stack,
  StatusBadge,
  Surface,
  Textarea,
  Typography,
  WorkspaceNotice,
} from "../index";

const meta = { title: "06 Page archetypes/Assessment", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const options = ["Check the original source", "Forward the message immediately", "Rely on the number of shares"];
function AssessmentExample() {
  const [choice, setChoice] = useState("");
  const [reflection, setReflection] = useState("");
  const [review, setReview] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);
  const first = useRef<HTMLFieldSetElement>(null);
  const reasoning = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const answered = Number(Boolean(choice)) + Number(Boolean(reflection.trim()));
  useEffect(() => {
    if (submitted) result.current?.querySelector<HTMLElement>("h2")?.focus();
  }, [submitted]);
  return (
    <PageFrame width="reading" aria-labelledby="assessment-title">
      <PageHeader
        titleId="assessment-title"
        title="Information evaluation"
        eyebrow="Example assessment"
        subtitle="Digital information skills · Knowledge check"
        actions={
          <StatusBadge tone={submitted ? "success" : "neutral"}>{submitted ? "Submitted" : "In progress"}</StatusBadge>
        }
      />
      <Stack gap="relaxed" className="mt-6">
        {submitted ? (
          <>
            <WorkspaceNotice tone="success">Example assessment submitted.</WorkspaceNotice>
            <Surface tone="panel" padding="relaxed">
              <div ref={result}>
                <Stack>
                  <Typography as="h2" variant="section" tabIndex={-1}>
                    Submitted responses
                  </Typography>
                  <RecordFacts
                    label="Responses"
                    columns={1}
                    items={[
                      { label: "First action", value: choice },
                      { label: "Reasoning", value: reflection },
                    ]}
                  />
                  <Typography as="p" variant="body" tone="muted">
                    Responses are recorded for review. No score or credit is implied by submission.
                  </Typography>
                </Stack>
              </div>
            </Surface>
          </>
        ) : (
          <>
            <Typography as="p" variant="body" tone="muted" role="status">
              {answered} of 2 responses completed
            </Typography>
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                if (answered !== 2) {
                  setError(true);
                  if (!choice) first.current?.querySelector<HTMLInputElement>("input")?.focus();
                  else reasoning.current?.focus();
                  return;
                }
                setError(false);
                setReview(true);
              }}
            >
              <Stack gap="relaxed">
                {error && <WorkspaceNotice tone="danger">Answer both questions before submitting.</WorkspaceNotice>}
                <Surface tone="panel" padding="standard">
                  <fieldset ref={first} className="min-w-0">
                    <legend className="mb-3 font-semibold">
                      1. What should you do before sharing an unfamiliar claim?
                    </legend>
                    <Stack gap="compact">
                      {options.map((option) => (
                        <SelectionCard
                          key={option}
                          kind="radio"
                          name="first-action"
                          title={option}
                          checked={choice === option}
                          onChange={(checked) => {
                            if (checked) {
                              setChoice(option);
                              setError(false);
                            }
                          }}
                          compact
                        />
                      ))}
                    </Stack>
                  </fieldset>
                </Surface>
                <Surface tone="panel" padding="standard">
                  <Stack>
                    <Typography as="h2" variant="subheading">
                      2. Explain your reasoning
                    </Typography>
                    <Field
                      label="Your reasoning"
                      required
                      description="Describe how you would evaluate the source and supporting evidence."
                    >
                      <Textarea
                        ref={reasoning}
                        value={reflection}
                        onChange={(event) => {
                          setReflection(event.target.value);
                          setError(false);
                        }}
                      />
                    </Field>
                  </Stack>
                </Surface>
              </Stack>
              <ActionFooter>
                <Button type="submit">Review submission</Button>
              </ActionFooter>
            </form>
            <ActionDialog
              title="Submit assessment"
              description="Confirm your two responses. This example becomes read-only after submission."
              open={review}
              confirmLabel="Submit responses"
              onClose={() => setReview(false)}
              onConfirm={() => {
                setReview(false);
                setSubmitted(true);
              }}
            >
              <RecordFacts
                label="Review responses"
                columns={1}
                items={[
                  { label: "First action", value: choice },
                  { label: "Reasoning", value: reflection },
                ]}
              />
            </ActionDialog>
          </>
        )}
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
    await expect(canvas.getByRole("alert")).toHaveTextContent("Answer both questions");
    await expect(canvas.getByRole("radio", { name: options[0] })).toHaveFocus();
    await userEvent.click(canvas.getByRole("radio", { name: options[0] }));
    await userEvent.type(
      canvas.getByRole("textbox", { name: /Your reasoning/ }),
      "Compare the claim with independent evidence.",
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("2 of 2 responses completed");
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    let dialog = within(canvas.getByRole("dialog", { name: "Submit assessment" }));
    await userEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await expect(canvas.getByRole("radio", { name: options[0] })).toBeChecked();
    await expect(canvas.getByRole("textbox", { name: /Your reasoning/ })).toHaveValue(
      "Compare the claim with independent evidence.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    dialog = within(canvas.getByRole("dialog", { name: "Submit assessment" }));
    await userEvent.click(dialog.getByRole("button", { name: "Submit responses" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Example assessment submitted.");
    await expect(canvas.getByRole("heading", { name: "Submitted responses" })).toHaveFocus();
    await expect(canvas.queryByRole("textbox")).not.toBeInTheDocument();
  },
};
export const VisualReview: Story = { render: () => <AssessmentExample /> };
