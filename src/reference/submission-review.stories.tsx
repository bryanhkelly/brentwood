import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  Field,
  Grid,
  PageFrame,
  PageHeader,
  RecordFacts,
  RubricScoreFields,
  Stack,
  StatusBadge,
  Surface,
  Textarea,
  Typography,
  WorkspaceNotice,
  type ScoreCriterion,
} from "../index";

const meta = {
  title: "05 Interaction patterns/Submission review",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const criteria: ScoreCriterion[] = [
  { id: "evidence", label: "Evidence", maxPoints: 6, description: "Uses relevant supporting information." },
  { id: "reasoning", label: "Reasoning", maxPoints: 4, description: "Explains the conclusion clearly." },
];

function ReviewExample() {
  const [values, setValues] = useState<Record<string, string>>({ evidence: "", reasoning: "" });
  const [feedback, setFeedback] = useState("");
  const [draftSaved, setDraftSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [released, setReleased] = useState(false);
  const errors = Object.fromEntries(
    criteria.flatMap((c) => {
      const raw = values[c.id] ?? "";
      return raw !== "" && (!Number.isFinite(Number(raw)) || Number(raw) < 0 || Number(raw) > c.maxPoints)
        ? [[c.id, "Enter a score from 0 to " + c.maxPoints + "."]]
        : [];
    }),
  );
  const valid = criteria.every((c) => (values[c.id] ?? "").trim() !== "") && Object.keys(errors).length === 0;
  const total = valid ? criteria.reduce((sum, c) => sum + Number(values[c.id]), 0) : null;
  return (
    <PageFrame width="wide" aria-labelledby="review-title">
      <PageHeader
        titleId="review-title"
        title="Review submitted work"
        eyebrow="Example instructor workspace"
        subtitle="Digital skills · Alex Morgan"
        actions={
          <StatusBadge tone={released ? "success" : "neutral"}>
            {released ? "Feedback released" : draftSaved ? "Draft saved" : "Ready for review"}
          </StatusBadge>
        }
      />
      <Grid columns={2} gap="relaxed" className="mt-6">
        <Surface tone="panel" padding="relaxed">
          <Stack gap="relaxed">
            <Typography as="h2" variant="section">
              Participant response
            </Typography>
            <Typography as="p" variant="reading">
              I would compare the claim with independent evidence and check the original publisher and date.
            </Typography>
            <RecordFacts
              label="Submission details"
              items={[
                { label: "Activity", value: "Evaluate a claim" },
                { label: "Submission state", value: "Submitted" },
              ]}
            />
          </Stack>
        </Surface>
        <Surface tone="panel" padding="relaxed">
          <Stack gap="relaxed">
            <Typography as="h2" variant="section">
              Score and feedback
            </Typography>
            {released ? (
              <>
                <WorkspaceNotice tone="success">Example score and feedback released.</WorkspaceNotice>
                <RecordFacts
                  columns={1}
                  items={[
                    { label: "Score", value: total + " / 10" },
                    { label: "Feedback", value: feedback || "No comment" },
                  ]}
                />
              </>
            ) : (
              <>
                {draftSaved && (
                  <WorkspaceNotice tone="info">Private grading draft saved. Feedback is not released.</WorkspaceNotice>
                )}
                <RubricScoreFields
                  criteria={criteria}
                  values={values}
                  errors={errors}
                  total={total}
                  pointsPossible={10}
                  onChange={(id, value) => {
                    setValues((previous) => ({ ...previous, [id]: value }));
                    setDraftSaved(false);
                  }}
                />
                <Field label="Feedback comment" description="Only released feedback is visible to the participant.">
                  <Textarea
                    value={feedback}
                    onChange={(event) => {
                      setFeedback(event.target.value);
                      setDraftSaved(false);
                    }}
                  />
                </Field>
                <ActionFooter layout="inline">
                  <Button variant="outline" onClick={() => setDraftSaved(true)}>
                    Save grading draft
                  </Button>
                  <Button disabled={!valid} onClick={() => setConfirm(true)}>
                    Release feedback
                  </Button>
                </ActionFooter>
                <ActionDialog
                  open={confirm}
                  title="Release score and feedback"
                  description="Confirm the example score and feedback. This is separate from saving a private draft."
                  confirmLabel="Release feedback"
                  onClose={() => setConfirm(false)}
                  onConfirm={() => {
                    setConfirm(false);
                    setReleased(true);
                  }}
                />
              </>
            )}
          </Stack>
        </Surface>
      </Grid>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <ReviewExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const evidence = canvas.getByRole("spinbutton", { name: /Evidence/ });
    const reasoning = canvas.getByRole("spinbutton", { name: /Reasoning/ });
    const release = canvas.getByRole("button", { name: "Release feedback" });
    await expect(release).toBeDisabled();
    await userEvent.type(evidence, "7");
    await expect(evidence).toHaveAttribute("aria-invalid", "true");
    await userEvent.clear(evidence);
    await userEvent.type(evidence, "6");
    await userEvent.type(reasoning, "0");
    await expect(canvas.getByText("Total: 6 / 10")).toBeVisible();
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Feedback comment" }),
      "Good evidence. Explain your conclusion next time.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save grading draft" }));
    await expect(canvas.getByText("Private grading draft saved. Feedback is not released.")).toBeVisible();
    await userEvent.click(release);
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Release score and feedback" })).getByRole("button", {
        name: "Cancel",
      }),
    );
    await expect(reasoning).toHaveValue(0);
    await userEvent.click(release);
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Release score and feedback" })).getByRole("button", {
        name: "Release feedback",
      }),
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("Example score and feedback released.");
    await expect(canvas.queryByRole("spinbutton")).not.toBeInTheDocument();
  },
};
export const VisualReview: Story = { render: () => <ReviewExample /> };
