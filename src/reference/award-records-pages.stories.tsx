import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  CredentialWalletPage,
  LearnerReportCardsPage,
  type LearnerCredentialRecord,
  type LearnerReportCardPeriod,
  type PageCommandState,
} from "../index";

const meta = {
  title: "07 Product pages/Learner/Report cards and credentials",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const periods: LearnerReportCardPeriod[] = [
  {
    id: "fall",
    title: "2026-2027 · Fall term · Quarter 1",
    issuerName: "Riverside Community School",
    grades: [
      {
        id: "g1",
        classTitle: "Algebra I",
        classHref: "#algebra",
        checkpointTitle: "Quarter 1 grade",
        grade: "A-",
        checkpointKind: "grading_period",
        finalized: "Nov 8, 2026",
        corrected: false,
      },
      {
        id: "g2",
        classTitle: "World History",
        classHref: "#history",
        checkpointTitle: "Quarter 1 grade",
        grade: "B+",
        checkpointKind: "grading_period",
        finalized: "Nov 10, 2026",
        corrected: true,
      },
    ],
  },
];

const credentials: LearnerCredentialRecord[] = [
  {
    id: "c1",
    title: "Digital confidence",
    kind: "digital_badge",
    statusLabel: "current",
    current: true,
    issuerName: "Riverside Community School",
    classTitle: "Digital confidence for everyday life",
    classHref: "#digital",
    verifiedMinutes: "540",
    issued: "Dec 2, 2026",
    replacement: false,
  },
  {
    id: "c2",
    title: "Community leadership",
    kind: "completion_certificate",
    statusLabel: "revoked",
    current: false,
    issuerName: "Riverside Community School",
    classTitle: "Learning experience unavailable",
    issued: "Jun 4, 2026",
    revoked: "Aug 20, 2026",
    replacement: true,
  },
];

export const ReportCards: Story = {
  render: () => (
    <LearnerReportCardsPage
      learnerName="Maya Ortiz"
      workspaceHref="#learning"
      contextSelected
      grades={{ kind: "ready" }}
      periods={periods}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Report cards" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Algebra I" })).toBeVisible();
    await expect(canvas.getByText("Corrected")).toBeVisible();
  },
};

export const FamilyReportCardsIncomplete: Story = {
  render: () => (
    <LearnerReportCardsPage
      learnerName="Leo Ortiz"
      workspaceHref="#family"
      contextSelected
      grades={{ kind: "ready" }}
      periods={periods}
      incomplete
    />
  ),
};

export const ReportCardsNoContext: Story = {
  render: () => (
    <LearnerReportCardsPage workspaceHref="#family" contextSelected={false} grades={{ kind: "ready" }} periods={[]} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Select an authorized operation and learner context.")).toBeVisible();
  },
};

export const ReportCardsLoading: Story = {
  render: () => (
    <LearnerReportCardsPage
      workspaceHref="#learning"
      contextSelected
      grades={{ kind: "loading", message: "Loading finalized report card grades." }}
      periods={[]}
    />
  ),
};

function WalletExample({ family = false }: { family?: boolean }) {
  const [download, setDownload] = useState<PageCommandState>({ kind: "idle" });
  return (
    <CredentialWalletPage
      family={family}
      workspaceHref={family ? "#family" : "#learning"}
      contextSelected
      credentials={{ kind: "ready" }}
      items={credentials}
      download={download}
      onDownload={() => setDownload({ kind: "failed", detail: "Credential artifact mismatch." })}
    />
  );
}

export const Credentials: Story = {
  render: () => <WalletExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Historical record. This credential is not currently valid.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Download badge (SVG)" }));
    await expect(canvas.getByText("Credential artifact mismatch.")).toBeVisible();
  },
};

export const FamilyCredentials: Story = { render: () => <WalletExample family /> };

export const CredentialsEmpty: Story = {
  render: () => (
    <CredentialWalletPage
      workspaceHref="#learning"
      contextSelected
      credentials={{ kind: "ready" }}
      items={[]}
      download={{ kind: "idle" }}
      onDownload={() => {}}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No certificates or badges from this issuer")).toBeVisible();
  },
};

export const CredentialsError: Story = {
  render: () => (
    <CredentialWalletPage
      workspaceHref="#learning"
      contextSelected
      credentials={{ kind: "error", message: "The collection could not be loaded." }}
      items={[]}
      onRetry={() => {}}
      download={{ kind: "idle" }}
      onDownload={() => {}}
    />
  ),
};
