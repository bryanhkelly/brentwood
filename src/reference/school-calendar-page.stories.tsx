import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  SchoolCalendarPage,
  type AcademicTermDraft,
  type AcademicYearDraft,
  type PageCommandState,
  type SchoolCalendarClosure,
  type SchoolCalendarPageProps,
  type SchoolCalendarPeriod,
  type SchoolClosureDraft,
} from "../index";

const meta = {
  title: "07 Product pages/Administration/School calendar",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const initialPeriods: SchoolCalendarPeriod[] = [
  { id: "y1", name: "2026–2027", kindLabel: "Academic year", dateLabel: "Aug 24, 2026 – Jun 11, 2027" },
  { id: "t1", name: "Fall term", kindLabel: "Term", dateLabel: "Aug 24, 2026 – Dec 18, 2026" },
  { id: "g1", name: "Quarter 2", kindLabel: "Grading period", dateLabel: "Oct 26, 2026 – Dec 18, 2026" },
];

const initialClosures: SchoolCalendarClosure[] = [
  {
    id: "c1",
    name: "Winter break",
    kindLabel: "Holiday",
    dateLabel: "Dec 21, 2026 – Jan 1, 2027",
    withdrawn: false,
    cancelledSessions: 14,
  },
  { id: "c2", name: "Snow day", kindLabel: "Weather or emergency", dateLabel: "Dec 3, 2026", withdrawn: true },
];

function Example({ canManage, overrides = {} }: { canManage: boolean; overrides?: Partial<SchoolCalendarPageProps> }) {
  const [periods, setPeriods] = useState(initialPeriods);
  const [closures, setClosures] = useState(initialClosures);
  const [closureDraft, setClosureDraft] = useState<SchoolClosureDraft>({
    name: "",
    kind: "holiday",
    startsOn: "",
    endsOn: "",
  });
  const [yearDraft, setYearDraft] = useState<AcademicYearDraft>({ name: "", startsOn: "", endsOn: "" });
  const [termDraft, setTermDraft] = useState<AcademicTermDraft>({ yearId: "y1", name: "", startsOn: "", endsOn: "" });
  const [closureCommand, setClosureCommand] = useState<PageCommandState>({ kind: "idle" });
  const [yearCommand, setYearCommand] = useState<PageCommandState>({ kind: "idle" });
  const [termCommand, setTermCommand] = useState<PageCommandState>({ kind: "idle" });
  const [withdrawal, setWithdrawal] = useState<PageCommandState>({ kind: "idle" });
  return (
    <SchoolCalendarPage
      hasOperation
      onRefresh={() => {}}
      calendar={{ kind: "ready" }}
      periods={periods}
      closures={closures}
      canManage={canManage}
      timezone="America/New_York"
      years={periods.filter((item) => item.kindLabel === "Academic year").map(({ id, name }) => ({ id, name }))}
      closureForm={{
        draft: closureDraft,
        onDraftChange: setClosureDraft,
        command: closureCommand,
        onSubmit: () => {
          setClosures([
            {
              id: "c" + (closures.length + 1),
              name: closureDraft.name,
              kindLabel: "Holiday",
              dateLabel: "Jan 18, 2027",
              withdrawn: false,
            },
            ...closures,
          ]);
          setClosureCommand({ kind: "accepted", detail: "Days with no classes added." });
        },
      }}
      yearForm={{
        draft: yearDraft,
        onDraftChange: setYearDraft,
        command: yearCommand,
        onSubmit: () => {
          setPeriods([
            ...periods,
            { id: "y2", name: yearDraft.name, kindLabel: "Academic year", dateLabel: "Aug 23, 2027 – Jun 9, 2028" },
          ]);
          setYearCommand({ kind: "accepted", detail: "Academic year added." });
        },
      }}
      termForm={{
        draft: termDraft,
        onDraftChange: setTermDraft,
        command: termCommand,
        onSubmit: () => setTermCommand({ kind: "accepted", detail: "Term added." }),
      }}
      withdrawal={withdrawal}
      onWithdraw={(id) => {
        setClosures(closures.map((item) => (item.id === id ? { ...item, withdrawn: true } : item)));
        setWithdrawal({ kind: "accepted", detail: "Withdrawn." });
      }}
      {...overrides}
    />
  );
}

export const Manager: Story = {
  render: () => <Example canManage />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const panel = within(canvas.getByRole("region", { name: "Add days with no classes" }));
    await userEvent.type(panel.getByRole("textbox", { name: /Name/ }), "Teacher work day");
    await userEvent.type(panel.getByLabelText(/First day/), "2027-01-18");
    await userEvent.type(panel.getByLabelText(/Last day/), "2027-01-18");
    await userEvent.click(panel.getByRole("button", { name: "Add days" }));
    await expect(canvas.getByText("Days with no classes added.")).toBeVisible();
    await expect(canvas.getByText("Teacher work day")).toBeVisible();
    await userEvent.click(canvas.getAllByRole("button", { name: "Withdraw" })[0]!);
    const dialog = within(canvas.getByRole("dialog", { name: "Withdraw these days?" }));
    await userEvent.click(dialog.getByRole("button", { name: "Withdraw" }));
    await expect(canvas.queryByRole("dialog", { name: "Withdraw these days?" })).not.toBeInTheDocument();
  },
};

export const Viewer: Story = {
  render: () => <Example canManage={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Withdraw" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Add days" })).not.toBeInTheDocument();
  },
};

export const EmptyCalendar: Story = {
  render: () => <Example canManage overrides={{ periods: [], closures: [], years: [] }} />,
};

export const NoOperation: Story = {
  render: () => <Example canManage overrides={{ hasOperation: false }} />,
};

export const Loading: Story = {
  render: () => (
    <Example canManage={false} overrides={{ calendar: { kind: "loading", message: "Loading the school calendar." } }} />
  ),
};
