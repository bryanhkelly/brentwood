import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { EntityPicker } from "./entity-picker";

const meta = { title: "03 Components/Entity picker" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const options = [
  { id: "alex", label: "Alex Morgan", detail: "Instruction" },
  { id: "jordan", label: "Jordan Lee", detail: "Operations" },
  { id: "sam", label: "Sam Rivera", detail: "Instruction", disabled: true },
];

function Example() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<readonly string[]>(["alex"]);
  const visible = options.filter((option) => option.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="max-w-md bg-background p-4 text-foreground">
      <EntityPicker
        label="Recipients"
        multiple
        query={query}
        onQueryChange={setQuery}
        options={visible}
        selected={selected}
        onChange={setSelected}
      />
    </div>
  );
}

export const SelectionSurvivesFilter: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("1 selected")).toBeVisible();
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search recipients" }), "Jordan");
    await expect(canvas.queryByText("Alex Morgan")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("checkbox", { name: /Jordan Lee/ }));
    await expect(canvas.getByText("2 selected")).toBeVisible();
    await userEvent.clear(canvas.getByRole("searchbox", { name: "Search recipients" }));
    await expect(canvas.getByRole("checkbox", { name: /Alex Morgan/ })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: /Sam Rivera/ })).toBeDisabled();
  },
};
