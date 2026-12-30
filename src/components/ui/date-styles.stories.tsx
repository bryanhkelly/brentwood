import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { formatDate, type DateStyle } from "../../lib/format-date";

const purposes: [DateStyle, string][] = [
  ["date", "Records"],
  ["day", "Where the year is already clear"],
  ["weekday", "Agendas and schedules"],
  ["full", "A heading for one day"],
  ["month", "A heading for one month"],
  ["shortMonth", "Chart and table labels"],
  ["time", "A time beside a known day"],
  ["dateTime", "When something happened"],
];

const meta = {
  title: "Foundations/Dates",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;

export const Purposes: StoryObj = {
  render: () => (
    <dl className="v7-type grid max-w-xl grid-cols-2 gap-3">
      {purposes.map(([style, use]) => (
        <div key={style} className="contents">
          <dt className="text-muted-foreground">{use}</dt>
          <dd>{formatDate("2026-12-07T09:00", { style })}</dd>
        </div>
      ))}
    </dl>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Dec 7, 2026")).toBeVisible();
    await expect(canvas.getByText("Monday, December 7, 2026")).toBeVisible();
  },
};
