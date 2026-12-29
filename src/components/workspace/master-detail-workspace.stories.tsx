import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { MasterDetailWorkspace, MasterDetailListItem } from "./master-detail-workspace";
import {
  Button,
  PageFrame,
  PageHeader,
  RecordFacts,
  StatusBadge,
  Stack,
  Inline,
  Surface,
  Typography,
  Notice,
} from "../../index";

const meta = {
  id: "v6-1-templates-master-detail-explorer",
  title: "06 Page archetypes/Master detail explorer",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const examples = [
  { id: "APP-1042", name: "Alex Morgan", site: "Valor Academy", program: "Digital skills", reviewed: false },
  {
    id: "APP-1043",
    name: "Jordan Ellis",
    site: "Riverside Learning Center",
    program: "Community leadership",
    reviewed: false,
  },
  { id: "APP-1044", name: "Maya Bennett", site: "Valor Academy", program: "After-school learning", reviewed: true },
];

function ReviewQueue() {
  const [records, setRecords] = useState(examples);
  const [selected, setSelected] = useState(examples[0]!.id);
  const [mode, setMode] = useState<"list" | "detail">("list");
  const [message, setMessage] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const focusIntent = useRef<"list" | "detail" | null>(null);
  const record = records.find((item) => item.id === selected)!;
  useEffect(() => {
    if (focusIntent.current === "detail")
      detailRef.current?.querySelector<HTMLElement>("[data-record-heading]")?.focus();
    if (focusIntent.current === "list")
      listRef.current?.querySelector<HTMLElement>('button[aria-pressed="true"]')?.focus();
    focusIntent.current = null;
  }, [selected, mode]);
  function choose(id: string) {
    setMessage("");
    if (id === selected && mode === "detail") {
      detailRef.current?.querySelector<HTMLElement>("[data-record-heading]")?.focus();
      return;
    }
    focusIntent.current = "detail";
    setSelected(id);
    setMode("detail");
  }
  return (
    <PageFrame width="wide" aria-labelledby="queue-title">
      <PageHeader
        titleId="queue-title"
        title="Application review"
        subtitle="Select a record, review the available information and record the review outcome."
      />
      <MasterDetailWorkspace
        className="mt-6"
        title="Review queue"
        description="Illustrative records. Review does not imply an admission decision."
        mobileMode={mode}
        list={
          <div ref={listRef}>
            <ul>
              {records.map((item) => (
                <li key={item.id}>
                  <MasterDetailListItem
                    title={item.name}
                    description={item.site + " · " + item.program}
                    selected={item.id === selected}
                    onSelect={() => choose(item.id)}
                    status={
                      <StatusBadge tone={item.reviewed ? "success" : "attention"}>
                        {item.reviewed ? "Reviewed" : "Review"}
                      </StatusBadge>
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        }
        detail={
          <div ref={detailRef} className="p-4 sm:p-5">
            <Stack gap="relaxed">
              <Button
                variant="outline"
                className="self-start md:hidden"
                onClick={() => {
                  focusIntent.current = "list";
                  setMode("list");
                }}
              >
                Back to queue
              </Button>
              <Inline justify="between" align="start">
                <div className="min-w-0">
                  <Typography as="p" variant="caption" tone="muted">
                    {record.id}
                  </Typography>
                  <Typography as="h3" variant="section" tabIndex={-1} data-record-heading="">
                    {record.name}
                  </Typography>
                </div>
                <StatusBadge tone={record.reviewed ? "success" : "attention"}>
                  {record.reviewed ? "Reviewed" : "Review required"}
                </StatusBadge>
              </Inline>
              <RecordFacts
                label="Application facts"
                items={[
                  { label: "Site", value: record.site },
                  { label: "Program", value: record.program },
                ]}
              />
              <Surface tone="subtle" padding="standard">
                <Typography as="p" variant="body">
                  Review the supplied information before recording an outcome. No real record is modified.
                </Typography>
              </Surface>
              {message && <Notice tone="success">{message}</Notice>}
              <Button
                className="self-start"
                disabled={record.reviewed}
                onClick={() => {
                  setRecords((previous) =>
                    previous.map((item) => (item.id === selected ? { ...item, reviewed: true } : item)),
                  );
                  setMessage("Review recorded.");
                }}
              >
                Mark reviewed
              </Button>
            </Stack>
          </div>
        }
      />
    </PageFrame>
  );
}

export const AdmissionsQueue: Story = {
  render: () => <ReviewQueue />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("main")).toHaveLength(1);
    const queue = canvas.getByRole("region", { name: "Records in queue" });
    const jordan = within(queue).getByRole("button", { name: /Jordan Ellis/ });
    await userEvent.click(jordan);
    const detail = canvas.getByRole("region", { name: "Selected record details" });
    const heading = within(detail).getByRole("heading", { name: "Jordan Ellis" });
    await expect(heading).toHaveFocus();
    await expect(within(detail).getByText("Riverside Learning Center")).toBeVisible();
    await userEvent.click(within(detail).getByRole("button", { name: "Mark reviewed" }));
    await expect(within(detail).getByRole("status")).toHaveTextContent("Review recorded.");
    await expect(within(detail).getByRole("button", { name: "Mark reviewed" })).toBeDisabled();
    const back = within(detail).queryByRole("button", { name: "Back to queue" });
    if (back) {
      await userEvent.click(back);
      await expect(jordan).toHaveFocus();
    }
    await expect(jordan).toHaveAttribute("aria-pressed", "true");
    await expect(jordan).toHaveTextContent("Reviewed");
  },
};
export const VisualReview: Story = { render: () => <ReviewQueue /> };

function ReadingFeed() {
  const [open, setOpen] = useState(false);
  return (
    <MasterDetailWorkspace
      title="Class posts"
      presentation="conversation"
      emphasis="queue"
      mobileMode={open ? "detail" : "list"}
      list={<MasterDetailListItem title="Welcome" selected={open} onSelect={() => setOpen(true)} />}
      detail={
        open ? (
          <button type="button" onClick={() => setOpen(false)}>
            Close thread
          </button>
        ) : undefined
      }
    />
  );
}
/** A feed read in place: no detail pane until something opens, and the feed keeps the wider share. */
export const QueueEmphasis: Story = {
  render: () => <ReadingFeed />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("region", { name: "Selected record details" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /Welcome/ }));
    const detail = canvas.getByRole("region", { name: "Selected record details" });
    const queue = canvasElement.querySelector("[data-split-queue]");
    if (queue?.getClientRects().length)
      await expect(queue.getBoundingClientRect().width).toBeGreaterThan(detail.getBoundingClientRect().width);
    await userEvent.click(canvas.getByRole("button", { name: "Close thread" }));
    await expect(canvas.queryByRole("region", { name: "Selected record details" })).toBeNull();
  },
};
