import { useMemo, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { RubricScoreFields } from "./rubric-score-fields";

const meta = { title: "03 Components/Rubric score fields" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const criteria = [
  { id: "clarity", label: "Clarity", maxPoints: 4, description: "Uses specific evidence." },
  { id: "reasoning", label: "Reasoning", maxPoints: 6 },
];

function Example() {
  const [values, setValues] = useState<Record<string, string>>({ clarity: "", reasoning: "" });
  const errors = useMemo(() => {
    const next: Record<string, string> = {};
    for (const criterion of criteria) {
      const raw = values[criterion.id] ?? "";
      if (raw === "") continue;
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0 || n > criterion.maxPoints)
        next[criterion.id] = `Enter 0–${criterion.maxPoints}.`;
    }
    return next;
  }, [values]);
  const total = criteria.every((c) => (values[c.id] ?? "") !== "" && !errors[c.id])
    ? criteria.reduce((sum, c) => sum + Number(values[c.id]), 0)
    : null;
  return (
    <div className="max-w-md bg-background p-4 text-foreground">
      <RubricScoreFields
        criteria={criteria}
        values={values}
        errors={errors}
        total={total}
        pointsPossible={10}
        onChange={(id, value) => setValues((prev) => ({ ...prev, [id]: value }))}
      />
    </div>
  );
}

export const MissingVersusInvalid: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Total: — / 10");
    await userEvent.type(canvas.getByRole("spinbutton", { name: /Clarity/ }), "5");
    await expect(canvas.getByText("Enter 0–4.")).toBeVisible();
    await userEvent.clear(canvas.getByRole("spinbutton", { name: /Clarity/ }));
    await userEvent.type(canvas.getByRole("spinbutton", { name: /Clarity/ }), "0");
    await userEvent.type(canvas.getByRole("spinbutton", { name: /Reasoning/ }), "6");
    await expect(canvas.getByRole("status")).toHaveTextContent("Total: 6 / 10");
  },
};
