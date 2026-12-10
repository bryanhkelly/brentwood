import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionFooter,
  Button,
  Field,
  GuidedSetupProgress,
  Input,
  PageFrame,
  PageHeader,
  RecordFacts,
  Select,
  Stack,
  Surface,
  Typography,
  Notice,
  type GuidedSetupStep,
} from "../index";

const meta = { title: "06 Page archetypes/Guided configuration", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const titles = ["Program information", "Delivery format", "Review and confirm"];
const initial = { name: "", format: "Facilitated" };
/** A page-owned draft and step state; no dependency on GuidedSetupShell or application services. */
function Configuration() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);
  const headingContainer = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const moveFocus = useRef(false);
  const progress: GuidedSetupStep[] = titles.map((title, index) => ({
    id: String(index),
    title,
    status: complete || index < step ? "complete" : index === step ? "current" : "upcoming",
  }));
  useEffect(() => {
    if (moveFocus.current) {
      headingContainer.current?.querySelector<HTMLElement>("[data-step-title]")?.focus();
      moveFocus.current = false;
    }
  }, [step, complete]);
  function navigate(next: number) {
    moveFocus.current = true;
    setError("");
    setStep(next);
  }
  function advance() {
    if (step === 0 && !draft.name.trim()) {
      setError("Enter a program name.");
      nameRef.current?.focus();
      return;
    }
    if (step < 2) {
      navigate(step + 1);
      return;
    }
    moveFocus.current = true;
    setComplete(true);
  }
  return (
    <PageFrame width="reading" aria-labelledby="setup-title">
      <PageHeader
        titleId="setup-title"
        title="Configure a learning program"
        eyebrow="Example setup"
        subtitle="Define a program, select a delivery format and review the draft."
      />
      <Stack gap="relaxed" className="mt-6">
        <GuidedSetupProgress steps={progress} label="Configuration progress" />
        {complete ? (
          <div ref={headingContainer}>
            <Stack gap="relaxed">
              <Typography as="h2" variant="section" tabIndex={-1} data-step-title="">
                Configuration complete
              </Typography>
              <Notice tone="success">Example configuration saved.</Notice>
              <RecordFacts
                label="Saved example configuration"
                items={[
                  { label: "Program name", value: draft.name },
                  { label: "Delivery format", value: draft.format },
                ]}
              />
              <Button
                variant="outline"
                className="self-start"
                onClick={() => {
                  setComplete(false);
                  setDraft(initial);
                  navigate(0);
                }}
              >
                Start another configuration
              </Button>
            </Stack>
          </div>
        ) : (
          <Surface tone="panel" padding="standard">
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                advance();
              }}
            >
              <div ref={headingContainer}>
                <Stack gap="relaxed">
                  <Typography as="p" variant="caption" tone="muted">
                    Step {step + 1} of {titles.length}
                  </Typography>
                  <Typography as="h2" variant="section" tabIndex={-1} data-step-title="">
                    {titles[step]}
                  </Typography>
                  {step === 0 && (
                    <Field label="Program name" required error={error}>
                      <Input
                        ref={nameRef}
                        value={draft.name}
                        onChange={(event) => {
                          setDraft({ ...draft, name: event.target.value });
                          setError("");
                        }}
                      />
                    </Field>
                  )}
                  {step === 1 && (
                    <Field label="Delivery format" description="Choose the example learning experience.">
                      <Select
                        value={draft.format}
                        onChange={(event) => setDraft({ ...draft, format: event.target.value })}
                      >
                        <option>Facilitated</option>
                        <option>Independent</option>
                        <option>Instructor-led</option>
                      </Select>
                    </Field>
                  )}
                  {step === 2 && (
                    <RecordFacts
                      label="Configuration review"
                      items={[
                        { label: "Program name", value: draft.name },
                        { label: "Delivery format", value: draft.format },
                      ]}
                    />
                  )}
                </Stack>
              </div>
              <ActionFooter
                layout="step"
                leading={
                  <Button variant="outline" disabled={step === 0} onClick={() => navigate(step - 1)}>
                    Back
                  </Button>
                }
              >
                <Button type="submit">{step === 2 ? "Confirm configuration" : "Continue"}</Button>
              </ActionFooter>
            </form>
          </Surface>
        )}
        <Typography as="p" variant="caption" tone="muted">
          Illustrative local draft. No program is created or published.
        </Typography>
      </Stack>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <Configuration />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("main")).toHaveLength(1);
    const progress = canvas.getByRole("list", { name: "Configuration progress" });
    await expect(progress.querySelector('[aria-current="step"]')).toHaveTextContent("Program information");
    const name = canvas.getByRole("textbox", { name: /Program name/ });
    const back = canvas.getByRole("button", { name: "Back" });
    const next = canvas.getByRole("button", { name: "Continue" });
    await expect(back.closest("[data-step-leading]")).not.toBeNull();
    await expect(next.closest("[data-step-actions]")).toHaveAttribute("data-justify", "end");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(name).toHaveFocus();
    await expect(name).toHaveAccessibleDescription("Enter a program name.");
    await userEvent.type(name, "Digital skills");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.getByRole("heading", { name: "Delivery format" })).toHaveFocus();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Delivery format" }), "Independent");
    await userEvent.click(canvas.getByRole("button", { name: "Back" }));
    await expect(canvas.getByRole("textbox", { name: /Program name/ })).toHaveValue("Digital skills");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.getByRole("combobox", { name: "Delivery format" })).toHaveValue("Independent");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(progress.querySelector('[aria-current="step"]')).toHaveTextContent("Review and confirm");
    await expect(canvas.getByLabelText("Configuration review")).toHaveTextContent("Digital skills");
    await userEvent.click(canvas.getByRole("button", { name: "Confirm configuration" }));
    await expect(canvas.getByRole("heading", { name: "Configuration complete" })).toHaveFocus();
    await expect(canvas.getByRole("status")).toHaveTextContent("Example configuration saved.");
    await expect(progress.querySelector('[aria-current="step"]')).toBeNull();
  },
};
export const VisualReview: Story = { render: () => <Configuration /> };
