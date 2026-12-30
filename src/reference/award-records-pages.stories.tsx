import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  CredentialWalletPage,
  LearnerReportCardsPage,
  type LearnerCredentialRecord,
  type LearnerReportCardDocument,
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
    await expect(canvas.getByText("No certificates or badges yet")).toBeVisible();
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

const documents: LearnerReportCardDocument[] = [
  {
    id: "rc-2",
    title: "Quarter 1 report card",
    period: "Nov 10, 2026",
    detail: "Revision 2 · corrects World History",
    result: "3.6 grade point average",
    status: { label: "Released", tone: "success" },
    href: "#report-card-2",
  },
  {
    id: "rc-1",
    title: "Quarter 1 report card",
    period: "Nov 8, 2026",
    detail: "Revision 1",
    result: "3.5 grade point average",
    status: { label: "Superseded", tone: "neutral" },
    href: "#report-card-1",
  },
];

export const ReportCardsWithDocuments: Story = {
  render: () => (
    <LearnerReportCardsPage
      learnerName="Maya Ortiz"
      workspaceHref="#learning"
      contextSelected
      grades={{ kind: "ready" }}
      periods={periods.map((period) => ({
        ...period,
        grades: period.grades.map((grade) => ({
          ...grade,
          documentHref: "#report-card-2",
          ...(grade.corrected ? { correctedHref: "#report-card-1" } : {}),
        })),
      }))}
      documents={documents}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Issued report cards" })).toBeVisible();
    await expect(canvas.getAllByRole("link", { name: "Quarter 1 report card" })).toHaveLength(2);
    await expect(canvas.getByText("Superseded")).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: "Corrected World History: view the earlier revision" }),
    ).toHaveAttribute("href", "#report-card-1");
    await expect(canvas.getByRole("link", { name: "Issued report card for Algebra I" })).toHaveAttribute(
      "href",
      "#report-card-2",
    );
  },
};

export const CredentialsWithRecords: Story = {
  render: () => (
    <CredentialWalletPage
      workspaceHref="#learning"
      contextSelected
      credentials={{ kind: "ready" }}
      items={[
        {
          ...credentials[0]!,
          motif: "technology",
          href: "#credential-c1",
          replacesHref: "#credential-c0",
          replacement: true,
        },
        { ...credentials[1]!, motif: "community", href: "#credential-c2", replacedByHref: "#credential-c3" },
      ]}
      download={{ kind: "idle" }}
      onDownload={() => {}}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "View credential record for Digital confidence" })).toHaveAttribute(
      "href",
      "#credential-c1",
    );
    await expect(
      canvas.getByRole("link", { name: "Replacement issuance for Digital confidence: view the earlier issuance" }),
    ).toHaveAttribute("href", "#credential-c0");
    await expect(
      canvas.getByRole("link", { name: "View the replacement issuance for Community leadership" }),
    ).toHaveAttribute("href", "#credential-c3");
  },
};

const showName = fn();

function SharedWallet({ family = false, mayChooseName = true }: { family?: boolean; mayChooseName?: boolean }) {
  const [showsName, setShowsName] = useState(false);
  return (
    <CredentialWalletPage
      family={family}
      workspaceHref={family ? "#family" : "#learning"}
      contextSelected
      credentials={{ kind: "ready" }}
      items={[
        {
          ...credentials[0]!,
          summary: "Uses everyday devices, messages and online services safely.",
          skills: ["Online safety", "Email", "Video calls"],
          expires: "Dec 2, 2028",
          sharing: {
            url: "https://learn.example.org/verify/3f1c9a52",
            linkedInHref: "https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME",
            showsName,
            mayChooseName,
          },
        },
      ]}
      download={{ kind: "idle" }}
      onDownload={() => {}}
      onShowNameChange={(id, next) => {
        showName(id, next);
        setShowsName(next);
      }}
    />
  );
}

export const CredentialsShared: Story = {
  render: () => <SharedWallet />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Open public page for Digital confidence" })).toHaveAttribute(
      "href",
      "https://learn.example.org/verify/3f1c9a52",
    );
    await expect(canvas.getByRole("link", { name: "Add to LinkedIn for Digital confidence" })).toBeVisible();
    await expect(canvas.getByText("Skills: Online safety, Email, Video calls")).toBeVisible();
    const choice = canvas.getByRole("checkbox", { name: "Show my name on the public page for Digital confidence" });
    await expect(choice).not.toBeChecked();
    await userEvent.click(choice);
    await expect(choice).toBeChecked();
    await expect(showName).toHaveBeenCalledWith("c1", true);
  },
};

export const FamilyCredentialsShared: Story = { render: () => <SharedWallet family /> };

export const CredentialsNameDecidedByGuardian: Story = {
  render: () => <SharedWallet mayChooseName={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("checkbox")).toBeNull();
    await expect(canvas.getByText(/A parent or guardian the school has confirmed can change this/)).toBeVisible();
  },
};
