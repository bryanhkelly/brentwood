import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  EntityPicker,
  Field,
  PageFrame,
  PageHeader,
  RecordFacts,
  Stack,
  Textarea,
  Typography,
  WorkspaceNotice,
  type EntityPickerOption,
} from "../index";
const meta = {
  title: "05 Interaction patterns/Recipient distribution",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const people: EntityPickerOption[] = [
  { id: "alex", label: "Alex Morgan", detail: "Example participant" },
  { id: "jordan", label: "Jordan Lee", detail: "Example participant" },
  { id: "maya", label: "Maya Bennett", detail: "Unavailable for this distribution", disabled: true },
];
function Example() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [message, setMessage] = useState("");
  const [review, setReview] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [failNext, setFailNext] = useState(true);
  const recipients = people.filter((person) => selected.includes(person.id));
  const eligible = recipients.length > 0 && recipients.every((person) => !person.disabled);
  const valid = eligible && !!message.trim();
  return (
    <PageFrame width="reading" aria-labelledby="distribution-title">
      <PageHeader
        titleId="distribution-title"
        title="Distribute a program update"
        eyebrow="Example communications"
        subtitle="Choose eligible recipients, compose a message and confirm the intended distribution."
      />
      <Stack gap="relaxed" className="mt-6">
        {sent ? (
          <>
            <WorkspaceNotice tone="success">Example distribution accepted. Delivery is not verified.</WorkspaceNotice>
            <RecordFacts
              items={[
                { label: "Recipients", value: recipients.map((person) => person.label).join(", ") },
                { label: "Message", value: message },
              ]}
            />
          </>
        ) : (
          <>
            {failed && (
              <WorkspaceNotice tone="danger">
                Example distribution failed. Recipients and message are retained.
              </WorkspaceNotice>
            )}
            <EntityPicker
              label="Recipients"
              options={people.filter((person) => person.label.toLowerCase().includes(query.toLowerCase()))}
              query={query}
              onQueryChange={setQuery}
              selected={selected}
              onChange={setSelected}
              multiple
            />
            <RecordFacts
              columns={1}
              items={[
                { label: "Selected recipients", value: recipients.map((person) => person.label).join(", ") || "None" },
              ]}
            />
            <Field label="Program update" required>
              <Textarea value={message} onChange={(event) => setMessage(event.target.value)} />
            </Field>
            <ActionFooter>
              <Button disabled={!valid} onClick={() => setReview(true)}>
                {failed ? "Review retry" : "Review distribution"}
              </Button>
            </ActionFooter>
          </>
        )}
        <Typography as="p" variant="caption" tone="muted">
          Fictional recipients and command outcomes. No actual message is sent.
        </Typography>
      </Stack>
      <ActionDialog
        open={review}
        title="Confirm distribution"
        description="Verify the intended recipients before submitting the example update."
        confirmLabel="Send update"
        onClose={() => setReview(false)}
        confirmDisabled={!valid}
        onConfirm={() => {
          setReview(false);
          if (failNext) {
            setFailNext(false);
            setFailed(true);
          } else {
            setFailed(false);
            setSent(true);
          }
        }}
      >
        <RecordFacts
          items={[
            { label: "Recipients", value: recipients.map((person) => person.label).join(", ") },
            { label: "Message", value: message },
          ]}
        />
      </ActionDialog>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("checkbox", { name: "Maya Bennett" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Alex Morgan" }));
    const search = canvas.getByRole("searchbox", { name: "Search recipients" });
    await userEvent.type(search, "Jordan");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Jordan Lee" }));
    await expect(canvas.getByText("2 selected")).toBeVisible();
    await userEvent.clear(search);
    await expect(canvas.getByRole("checkbox", { name: "Alex Morgan" })).toBeChecked();
    await userEvent.type(canvas.getByRole("textbox", { name: /Program update/ }), "Materials are available.");
    await userEvent.click(canvas.getByRole("button", { name: "Review distribution" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Confirm distribution" })).getByRole("button", { name: "Cancel" }),
    );
    await expect(canvas.getByText("2 selected")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Review distribution" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Confirm distribution" })).getByRole("button", { name: "Send update" }),
    );
    await expect(canvas.getByRole("alert")).toHaveTextContent("Example distribution failed");
    await expect(canvas.getByRole("textbox", { name: /Program update/ })).toHaveValue("Materials are available.");
    await userEvent.click(canvas.getByRole("button", { name: "Review retry" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Confirm distribution" })).getByRole("button", { name: "Send update" }),
    );
    await expect(canvas.getByText("Example distribution accepted. Delivery is not verified.")).toBeVisible();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
