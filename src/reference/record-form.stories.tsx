import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionFooter,
  Button,
  Field,
  FormErrorSummary,
  Input,
  PageFrame,
  PageHeader,
  Stack,
  Textarea,
  Typography,
  UnsavedChangesNotice,
  WorkspaceNotice,
} from "../index";

const meta = { title: "06 Page archetypes/Record form", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

type Draft = { name: string; description: string };
const initial: Draft = { name: "Community learning program", description: "An illustrative program record." };

/** Direct page composition. The example owns its draft and command outcome. */
function RecordForm() {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const dirty = draft.name !== saved.name || draft.description !== saved.description;
  return (
    <PageFrame width="reading" aria-labelledby="record-form-title">
      <PageHeader
        titleId="record-form-title"
        eyebrow="Example configuration"
        title="Edit program information"
        subtitle="Update the name and description of this example record."
      />
      <Stack gap="relaxed" className="mt-6">
        {notice && (
          <WorkspaceNotice tone="success" onDismiss={() => setNotice("")}>
            {notice}
          </WorkspaceNotice>
        )}
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const name = draft.name.trim();
            if (!name) {
              setError("Enter a program name.");
              nameRef.current?.focus();
              return;
            }
            const next = { ...draft, name };
            setSaved(next);
            setDraft(next);
            setError("");
            setNotice("Changes saved.");
          }}
        >
          <Stack gap="relaxed">
            <Typography as="h2" variant="section">
              Program details
            </Typography>
            {error && <FormErrorSummary errors={[{ id: "program-name", label: "Program name", message: error }]} />}
            {dirty && <UnsavedChangesNotice />}
            <Field label="Program name" required error={error}>
              <Input
                id="program-name"
                ref={nameRef}
                value={draft.name}
                onChange={(event) => {
                  setDraft({ ...draft, name: event.target.value });
                  setError("");
                  setNotice("");
                }}
              />
            </Field>
            <Field label="Description" description="Briefly describe what participants can expect.">
              <Textarea
                value={draft.description}
                onChange={(event) => {
                  setDraft({ ...draft, description: event.target.value });
                  setNotice("");
                }}
              />
            </Field>
          </Stack>
          <ActionFooter>
            <Button type="submit" disabled={!dirty}>
              Save changes
            </Button>
            <Button
              variant="outline"
              disabled={!dirty}
              onClick={() => {
                setDraft(saved);
                setError("");
                setNotice("");
              }}
            >
              Discard changes
            </Button>
          </ActionFooter>
        </form>
        <Typography as="p" variant="caption" tone="muted">
          Illustrative local data. No records are sent to a service.
        </Typography>
      </Stack>
    </PageFrame>
  );
}

export const Interactive: Story = {
  render: () => <RecordForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: /Program name/ });
    const save = canvas.getByRole("button", { name: "Save changes" });
    const discard = canvas.getByRole("button", { name: "Discard changes" });
    await expect(canvas.getAllByRole("main")).toHaveLength(1);
    await expect(canvas.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await expect(save).toBeDisabled();
    await userEvent.clear(field);
    await userEvent.click(save);
    await expect(field).toHaveFocus();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("Enter a program name.");
    await userEvent.type(field, "Digital skills program");
    await userEvent.click(save);
    await expect(canvas.getByRole("status")).toHaveTextContent("Changes saved.");
    await expect(save).toBeDisabled();
    await userEvent.clear(field);
    await userEvent.type(field, "Unsaved name");
    await userEvent.click(discard);
    await expect(field).toHaveValue("Digital skills program");
    await expect(discard).toBeDisabled();
  },
};
export const VisualReview: Story = { render: () => <RecordForm /> };
