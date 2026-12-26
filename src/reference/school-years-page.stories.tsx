import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SchoolYearSetupPage, type PageCommandState, type SchoolYearStudioRow } from "../index";

const meta = {
  title: "07 Product pages/Administration/School-year setup",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <SchoolYearSetupPage
      site="Example site"
      year="2027–2028"
      firstDay="August 23, 2027"
      lastDay="June 2, 2028"
      confirmed={flag}
      onConfirm={() => setFlag(true)}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };

const seeded: SchoolYearStudioRow[] = [
  {
    id: "year-2026",
    name: "2026–2027",
    dates: "Aug 24, 2026 to Jun 4, 2027",
    state: "Active",
    termCount: "2",
    gradingPeriodCount: "4",
  },
  {
    id: "year-2027",
    name: "2027–2028",
    dates: "Aug 23, 2027 to Jun 2, 2028",
    state: "Ready",
    termCount: "2",
    gradingPeriodCount: "4",
    canActivate: true,
  },
];

function Studio() {
  const [years, setYears] = useState(seeded);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  return (
    <SchoolYearSetupPage
      studio={{
        years: { kind: "ready", isEmpty: years.length === 0 },
        items: years,
        onActivate: (id) => {
          setYears((current) =>
            current.map((year) =>
              year.id === id
                ? { ...year, state: "Active", canActivate: false }
                : year.state === "Active"
                  ? { ...year, state: "Closed" }
                  : year,
            ),
          );
          setCommand({ kind: "accepted", detail: "School year activated." });
        },
        command,
      }}
    />
  );
}

export const Interactive: Story = {
  render: () => <Studio />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "School years" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Activate 2027–2028" }));
    await expect(canvas.getByText("School year activated.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Activate 2027–2028" })).toBeNull();
  },
};

export const Empty: Story = {
  render: () => (
    <SchoolYearSetupPage
      studio={{
        years: { kind: "ready", isEmpty: true },
        items: [],
        onActivate: () => {},
        command: { kind: "idle" },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No school years yet")).toBeVisible();
  },
};
