import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "./button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowHead } from "./table";
import { tokenColor } from "../../testing/token-color";

const meta = {
  id: "v6-1-foundations-semantic-tables",
  title: "02 Primitives/Semantic tables",
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const assessments = ["Reading analysis", "Research paper", "Unit assessment"];
const students = [
  { id: "jordan", name: "Jordan Lee", cells: ["Returned", "Submitted", "Not started"] },
  { id: "avery", name: "Avery Morgan", cells: ["Graded", "Returned", "Submitted"] },
];

function GradebookGridExample() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="min-w-0 bg-background p-4 text-foreground sm:p-8">
      <h1 className="mb-4 font-serif text-2xl">Gradebook table preview</h1>
      <Table
        scrollLabel="Gradebook student assessment grid"
        aria-label="Gradebook student assessment grid"
        className="min-w-[42rem] border-collapse text-sm"
      >
        <TableCaption className="sr-only">Sample assessment results for two example students</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Student</TableHead>
            {assessments.map((title) => (
              <TableHead scope="col" key={title}>
                {title}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student) => (
            <TableRow key={student.id}>
              <TableRowHead>{student.name}</TableRowHead>
              {student.cells.map((status, index) => (
                <TableCell key={assessments[index]}>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setOpened(`${student.name}: ${assessments[index]}`)}
                  >
                    {status}
                  </Button>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <output className="mt-4 block text-sm" aria-live="polite">
        {opened ? `Opened: ${opened}` : "Select a grade cell to preview its action."}
      </output>
    </div>
  );
}

export const ResponsiveGradebookSemantics: Story = {
  render: () => <GradebookGridExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table", { name: "Gradebook student assessment grid" });
    await expect(table).toBeVisible();
    const headerRow = within(table).getAllByRole("row")[0]!;
    await expect(canvasElement.ownerDocument.defaultView!.getComputedStyle(headerRow).borderBottomColor).toBe(
      tokenColor(canvasElement, "--border"),
    );
    await expect(within(table).getAllByRole("columnheader")).toHaveLength(4);
    await expect(within(table).getAllByRole("rowheader")).toHaveLength(2);
    const submitted = within(table).getAllByRole("button", { name: "Submitted" })[0];
    if (!submitted) throw new Error("Expected a Submitted cell in the sample gradebook.");
    await userEvent.click(submitted);
    await expect(canvas.getByText("Opened: Jordan Lee: Research paper")).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Gradebook student assessment grid" })).toHaveAttribute(
      "tabindex",
      "0",
    );
  },
};

export const ReadOnlyEvidence: Story = {
  render: () => (
    <div className="bg-background p-4 text-foreground">
      <Table scrollLabel="Participation by Site" aria-label="Participation by Site">
        <TableCaption>Participation by Site. The totals are illustrative and not funding evidence.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Site</TableHead>
            <TableHead scope="col">Registered</TableHead>
            <TableHead scope="col">Completed</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableRowHead>Community learning center</TableRowHead>
            <TableCell>24</TableCell>
            <TableCell>19</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
};

export const DensityAndRowIdentity: Story = {
  render: () => (
    <div className="min-w-0 space-y-6 bg-background p-4">
      <h1 className="font-serif text-3xl">Table density</h1>
      {(["compact", "standard", "comfortable", "inherited"] as const).map((density) => (
        <section key={density}>
          <h2 className="mb-2 text-base font-semibold capitalize">{density}</h2>
          <Table
            aria-label={density + " table"}
            density={density === "inherited" ? undefined : density}
            scrollLabel={density + " records"}
            freezeRowHeader
            className="min-w-[34rem]"
          >
            <TableHeader>
              <TableRow>
                <TableHead className="w-36">Participant</TableHead>
                <TableHead>Program</TableHead>
                <TableHead>Completed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableRowHead>Alex Morgan</TableRowHead>
                <TableCell>Digital skills</TableCell>
                <TableCell className="tabular-nums">4 of 6</TableCell>
              </TableRow>
              <TableRow>
                <TableRowHead>Jordan Lee</TableRowHead>
                <TableCell>Community learning</TableCell>
                <TableCell className="tabular-nums">6 of 6</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      view = canvasElement.ownerDocument.defaultView!;
    const cells = (["compact", "standard", "comfortable"] as const).map((density) => {
      const table = canvas.getByRole("table", { name: density + " table" });
      return within(table).getByRole("cell", { name: "Digital skills" });
    });
    const paddings = cells.map((cell) => parseFloat(view.getComputedStyle(cell).paddingTop));
    await expect(paddings[0]!).toBeLessThan(paddings[1]!);
    await expect(paddings[1]!).toBeLessThan(paddings[2]!);
    const inherited = within(canvas.getByRole("table", { name: "inherited table" })).getByRole("cell", {
      name: "Digital skills",
    });
    const compact = canvasElement.ownerDocument.documentElement.dataset.density === "compact";
    await expect(parseFloat(view.getComputedStyle(inherited).paddingTop)).toBe(paddings[compact ? 0 : 1]);
    const identity = within(canvas.getByRole("table", { name: "compact table" })).getByRole("rowheader", {
      name: "Alex Morgan",
    });
    await expect(view.getComputedStyle(identity).position).toBe(view.innerWidth >= 640 ? "sticky" : "static");
  },
};

export const FrozenFocus: Story = {
  render: () => (
    <div className="min-w-0 bg-background p-4">
      <h1 className="font-serif text-3xl">Frozen row focus</h1>
      <div className="max-w-[30rem]">
        <Table
          scrollLabel="Frozen focus matrix"
          aria-label="Frozen focus matrix"
          freezeRowHeader
          className="w-[60rem] min-w-[60rem]"
        >
          <TableHeader>
            <TableRow>
              <TableHead className="w-40">Participant</TableHead>
              {Array.from({ length: 5 }, (_, i) => (
                <TableHead key={i} className="w-40">
                  Activity {i + 1}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableRowHead>Alex Morgan</TableRowHead>
              {Array.from({ length: 5 }, (_, i) => (
                <TableCell key={i}>
                  <Button variant="outline" size="sm">
                    Score {i + 1}
                  </Button>
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  ),
};
