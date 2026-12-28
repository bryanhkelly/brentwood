import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ContentTabs } from "./content-tabs";
import { Field } from "../ui/field";
import { Input } from "../ui/input";

const meta = { title: "03 Components/Content tabs", component: ContentTabs } satisfies Meta<typeof ContentTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

function ReviewPanel() {
  const [note, setNote] = useState("");
  return (
    <Field label="Review note">
      <Input value={note} onChange={(event) => setNote(event.target.value)} />
    </Field>
  );
}
function Example() {
  const [tab, setTab] = useState("overview");
  return (
    <ContentTabs
      label="Class record"
      selected={tab}
      onChange={setTab}
      tabs={[
        { id: "overview", label: "Overview", content: <p>Class record overview</p> },
        { id: "review", label: "Review", deferUntilSelected: true, content: <ReviewPanel /> },
      ]}
    />
  );
}

export const DeferredPanel: Story = {
  render: () => <Example />,
  args: { label: "Class record", selected: "overview", onChange: () => undefined, tabs: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByLabelText("Review note")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("tab", { name: "Overview" }));
    await userEvent.keyboard("{ArrowRight}");
    const note = await canvas.findByLabelText("Review note");
    await userEvent.type(note, "Keep this draft");
    await userEvent.click(canvas.getByRole("tab", { name: "Overview" }));
    await expect(note).not.toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Review" }));
    await expect(canvas.getByLabelText("Review note")).toHaveValue("Keep this draft");
  },
};
