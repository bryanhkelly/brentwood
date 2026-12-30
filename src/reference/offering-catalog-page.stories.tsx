import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  OfferingCatalogPage,
  type OfferingCatalogProgram,
  type OfferingCatalogVersion,
  type OfferingPublicationDraft,
  type PageCommandState,
} from "../index";
import { recordChoices } from "./fixtures/record-choices";

const meta = {
  title: "07 Product pages/Administration/Programs and offerings",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const programs: OfferingCatalogProgram[] = [
  {
    id: "p1",
    title: "Digital skills for adults",
    status: "published",
    publisher: "Community Learning Network",
    publisherHref: "#organization",
  },
];
const versions: OfferingCatalogVersion[] = [
  {
    id: "o1",
    title: "AI & Digital Skills",
    revision: "r2",
    versionState: "published",
    participation: "Noncredit",
    program: "Digital skills for adults",
    deployHref: "#deploy-o1",
    pricesHref: "#prices-o1",
  },
  {
    id: "o2",
    title: "Spreadsheet foundations",
    revision: "r1",
    versionState: "draft",
    participation: "Credit eligible",
    program: "Digital skills for adults",
    deployHref: "#deploy-o2",
    pricesUnavailable: "Publisher not loaded",
  },
];
const emptyDraft: OfferingPublicationDraft = {
  operationId: "operation-1",
  programTitle: "",
  offeringTitle: "",
  description: "",
  revision: "1",
  creditEligible: false,
};
const window = <T,>(rows: readonly T[]) => ({
  state: { kind: "ready" } as const,
  rows,
  hasNext: false,
  hasPrevious: false,
  onFirst: () => {},
  onNext: () => {},
});

function Example() {
  const [rows, setRows] = useState(versions);
  const [draft, setDraft] = useState(emptyDraft);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [page, setPage] = useState(0);
  return (
    <OfferingCatalogPage
      actions={
        <Button type="button" variant="secondary">
          Refresh
        </Button>
      }
      programs={{
        ...window(programs),
        hasNext: page === 0,
        hasPrevious: page > 0,
        onNext: () => setPage(1),
        onFirst: () => setPage(0),
      }}
      offerings={window(rows)}
      publication={{
        draft,
        onDraftChange: (next) => {
          setDraft(next);
          setCommand({ kind: "idle" });
        },
        command,
        operations: recordChoices.organizations,
        onPublish: () => {
          setRows([
            {
              id: "o3",
              title: draft.offeringTitle,
              revision: "r" + draft.revision,
              versionState: "published",
              participation: draft.creditEligible ? "Credit eligible" : "Noncredit",
              program: draft.programTitle,
            },
            ...rows,
          ]);
          setDraft(emptyDraft);
          setCommand({ kind: "accepted", detail: "Offering published." });
        },
      }}
    />
  );
}

export const Reference: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Programs and offerings" })).toBeVisible();
    await expect(canvas.getByText("Publisher not loaded")).toBeVisible();
    const pagination = within(canvas.getByRole("group", { name: "Program pagination" }));
    await expect(pagination.getByRole("button", { name: "First page" })).toBeDisabled();
    await userEvent.click(pagination.getByRole("button", { name: "Next page" }));
    await expect(pagination.getByRole("button", { name: "First page" })).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: "Publish offering" }));
    await expect(canvas.getByText("Enter the program title.")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /Program title/ }), "Community leadership");
    await userEvent.type(canvas.getByRole("textbox", { name: /Offering title/ }), "Leading local projects");
    await userEvent.type(canvas.getByRole("textbox", { name: /Description/ }), "A four-session workshop.");
    await userEvent.click(canvas.getByRole("button", { name: "Publish offering" }));
    await expect(canvas.getByText("Offering published.")).toBeVisible();
    await expect(canvas.getByText("Leading local projects")).toBeVisible();
  },
};

export const ReadOnly: Story = {
  render: () => <OfferingCatalogPage programs={window(programs)} offerings={window(versions)} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Publish offering" })).not.toBeInTheDocument();
  },
};

export const LoadingAndEmpty: Story = {
  render: () => (
    <OfferingCatalogPage
      programs={{ ...window([]), state: { kind: "loading", message: "Loading programs." } }}
      offerings={{ ...window([]), state: { kind: "ready", isEmpty: true } }}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No offerings yet")).toBeVisible();
  },
};

export const NotConnected: Story = {
  render: () => <OfferingCatalogPage connected={false} programs={window([])} offerings={window([])} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Sign in to continue")).toBeVisible();
  },
};
