import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  CredentialAdministrationPage,
  type CredentialDefinitionDraft,
  type CredentialDefinitionRow,
  type CredentialIssuanceRow,
  type CredentialIssueDraft,
  type CredentialResponsibilityMode,
  type CredentialRevocationDraft,
  type CredentialVersionChoiceDraft,
  type PageCommandState,
} from "../index";

const meta = {
  title: "07 Product pages/Administration/Credential administration",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const responsibilities: { value: CredentialResponsibilityMode; label: string }[] = [
  { value: "author", label: "Author credential definitions" },
  { value: "approve", label: "Approve and retire definitions" },
  { value: "issue", label: "Issue and replace awards" },
  { value: "revoke", label: "Revoke awards" },
];

const initialDefinitions: CredentialDefinitionRow[] = [
  {
    id: "v1",
    title: "Robotics fundamentals certificate",
    type: "Certificate",
    evidence: "Class completion",
    revision: "1",
    state: "published",
  },
  {
    id: "v2",
    title: "Robotics explorer badge",
    type: "Badge",
    evidence: "Class completion",
    revision: "1",
    state: "draft",
    statement: "Skills: robotics, teamwork · Signed by Dana Whitfield, Program director · Lasts 24 months",
  },
];

const initialIssuances: CredentialIssuanceRow[] = [
  {
    id: "i1",
    learner: "Avery Chen",
    title: "Robotics fundamentals certificate",
    issued: "Dec 4, 2026",
    history: "Issued",
  },
  {
    id: "i2",
    learner: "Sam Ortiz",
    title: "Robotics fundamentals certificate",
    issued: "Nov 20, 2026",
    history: "Revoked",
  },
];

const emptyDefinition: CredentialDefinitionDraft = {
  definitionId: "",
  title: "",
  kind: "",
  revision: "1",
  requiredClassIds: [],
  source: "",
  minutes: "",
  summary: "",
  criteria: "",
  skills: "",
  ends: "",
  validMonths: "",
  expiresOn: "",
  signatoryName: "",
  signatoryTitle: "",
};

function Example({ kind, initial }: { kind: "class" | "deployment"; initial: CredentialResponsibilityMode }) {
  const [responsibility, setResponsibility] = useState(initial);
  const [definitions, setDefinitions] = useState(initialDefinitions);
  const [issuances, setIssuances] = useState(initialIssuances);
  const [draft, setDraft] = useState(emptyDefinition);
  const [draftCommand, setDraftCommand] = useState<PageCommandState>({ kind: "idle" });
  const [publish, setPublish] = useState<CredentialVersionChoiceDraft>({ versionId: "" });
  const [publishCommand, setPublishCommand] = useState<PageCommandState>({ kind: "idle" });
  const [retire, setRetire] = useState<CredentialVersionChoiceDraft>({ versionId: "" });
  const [retireCommand, setRetireCommand] = useState<PageCommandState>({ kind: "idle" });
  const [award, setAward] = useState("");
  const [issue, setIssue] = useState<CredentialIssueDraft>({ versionId: "", eligibleId: "", priorIssuanceId: "" });
  const [issueCommand, setIssueCommand] = useState<PageCommandState>({ kind: "idle" });
  const [revoke, setRevoke] = useState<CredentialRevocationDraft>({ issuanceId: "", reason: "" });
  const [revokeCommand, setRevokeCommand] = useState<PageCommandState>({ kind: "idle" });
  const published = definitions.filter((row) => row.state === "published");
  const option = (row: CredentialDefinitionRow) => ({
    value: row.id,
    label: row.title + " · revision " + row.revision,
  });
  const heads = issuances.filter((row) => row.history !== "Replaced");
  const program = kind === "deployment";
  return (
    <CredentialAdministrationPage
      kind={kind}
      backHref={program ? "#deployment" : "#class"}
      authorized
      responsibilities={responsibilities}
      responsibility={responsibility}
      onResponsibilityChange={setResponsibility}
      definitions={{ kind: "ready" }}
      definitionItems={definitions}
      draftForm={{
        existingDefinitions: definitions.map((row) => ({
          value: row.id,
          label: row.title + " · latest revision " + row.revision,
        })),
        classes: program
          ? {
              state: { kind: "ready" },
              options: [
                { value: "c1", label: "Robotics I · Fall" },
                { value: "c2", label: "Robotics II · Spring" },
              ],
            }
          : undefined,
        draft,
        onDraftChange: (next) => {
          setDraft(next);
          setDraftCommand({ kind: "idle" });
        },
        errors: {
          ...(draft.title.trim() ? {} : { title: "Enter a credential title." }),
          ...(draft.kind ? {} : { kind: "Select a credential type." }),
          ...(Number.isInteger(Number(draft.revision)) && Number(draft.revision) > 0
            ? {}
            : { revision: "Enter a positive whole revision." }),
          ...(program && !draft.requiredClassIds.length ? { requiredClassIds: "Select at least one Class." } : {}),
          ...(program && !draft.source ? { source: "Choose an evidence requirement." } : {}),
        },
        dirty: draft.title !== "",
        command: draftCommand,
        onSubmit: () => {
          setDefinitions([
            ...definitions,
            {
              id: "v" + (definitions.length + 1),
              title: draft.title.trim(),
              type: draft.kind === "digital_badge" ? "Badge" : "Certificate",
              evidence: program ? draft.requiredClassIds.length + " completed Classes" : "Class completion",
              revision: draft.revision,
              state: "draft",
            },
          ]);
          setDraft(emptyDefinition);
          setDraftCommand({ kind: "accepted", detail: "Changes saved." });
        },
      }}
      publishForm={{
        options: definitions.filter((row) => row.state === "draft").map(option),
        draft: publish,
        onDraftChange: setPublish,
        errors: publish.versionId ? {} : { versionId: "Select a draft." },
        command: publishCommand,
        onSubmit: () => {
          setDefinitions(
            definitions.map((row) => (row.id === publish.versionId ? { ...row, state: "published" } : row)),
          );
          setPublish({ versionId: "" });
          setPublishCommand({ kind: "accepted", detail: "Changes saved." });
        },
      }}
      retireForm={{
        options: published.map(option),
        draft: retire,
        onDraftChange: setRetire,
        errors: retire.versionId ? {} : { versionId: "Select a published version." },
        command: retireCommand,
        onSubmit: () => {
          setDefinitions(definitions.map((row) => (row.id === retire.versionId ? { ...row, state: "retired" } : row)));
          setRetire({ versionId: "" });
          setRetireCommand({ kind: "accepted", detail: "Changes saved." });
        },
      }}
      issuances={{ state: { kind: "ready" }, items: issuances }}
      awardChoice={
        program
          ? {
              options: published.map((row) => ({ value: row.id, label: row.title })),
              selected: award,
              onChange: setAward,
            }
          : undefined
      }
      issueForm={
        program && !award
          ? undefined
          : {
              versionOptions: program ? undefined : published.map(option),
              eligibility: { kind: "ready" },
              eligibleOptions: [
                { value: "e1", label: "Jordan Park" },
                { value: "e2", label: "Riley Brooks" },
              ],
              priorOptions: heads.map((row) => ({ value: row.id, label: row.learner + " · " + row.title })),
              draft: issue,
              onDraftChange: (next) => {
                setIssue(next);
                setIssueCommand({ kind: "idle" });
              },
              errors: {
                ...(program || issue.versionId ? {} : { versionId: "Select a published credential." }),
                ...(issue.eligibleId ? {} : { eligibleId: "Select a learner." }),
              },
              command: issueCommand,
              onSubmit: () => {
                const versionId = program ? award : issue.versionId;
                setIssuances([
                  {
                    id: "i" + (issuances.length + 1),
                    learner: issue.eligibleId === "e1" ? "Jordan Park" : "Riley Brooks",
                    title: definitions.find((row) => row.id === versionId)?.title ?? "",
                    issued: "Dec 18, 2026",
                    history: "Issued",
                  },
                  ...issuances,
                ]);
                setIssue({ versionId: "", eligibleId: "", priorIssuanceId: "" });
                setIssueCommand({ kind: "accepted", detail: "Changes saved." });
              },
            }
      }
      revokeForm={{
        options: heads
          .filter((row) => row.history !== "Revoked")
          .map((row) => ({ value: row.id, label: row.learner + " · " + row.title })),
        draft: revoke,
        onDraftChange: setRevoke,
        errors: {
          ...(revoke.issuanceId ? {} : { issuanceId: "Select an award." }),
          ...(revoke.reason.trim() ? {} : { reason: "Enter a revocation reason." }),
        },
        command: revokeCommand,
        onSubmit: () => {
          setIssuances(issuances.map((row) => (row.id === revoke.issuanceId ? { ...row, history: "Revoked" } : row)));
          setRevoke({ issuanceId: "", reason: "" });
          setRevokeCommand({ kind: "accepted", detail: "Changes saved." });
        },
      }}
    />
  );
}

export const ClassAuthor: Story = {
  render: () => <Example kind="class" initial="author" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: /Credential title/ }), "Robotics mentor badge");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Credential type/ }), "digital_badge");
    await userEvent.click(canvas.getByRole("button", { name: "Create draft" }));
    await expect(canvas.getByText("Draft created. An independent approver must publish it.")).toBeVisible();
    await expect(canvas.getByText("Robotics mentor badge")).toBeVisible();
  },
};

export const ClassApprover: Story = {
  render: () => <Example kind="class" initial="approve" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Draft to publish/ }), "v2");
    await userEvent.click(canvas.getByRole("button", { name: "Approve and publish" }));
    await expect(canvas.getByText("Credential version published.")).toBeVisible();
  },
};

export const ClassIssuer: Story = {
  render: () => <Example kind="class" initial="issue" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Published credential/ }), "v1");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Verified learner completion/ }), "e1");
    await userEvent.click(canvas.getByRole("button", { name: "Issue credential" }));
    await expect(canvas.getByText("The award issuance has been recorded.")).toBeVisible();
    await expect(canvas.getByRole("rowheader", { name: "Jordan Park" })).toBeVisible();
  },
};

export const ClassRevoker: Story = {
  render: () => <Example kind="class" initial="revoke" />,
};

export const DeploymentAuthor: Story = {
  render: () => <Example kind="deployment" initial="author" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Program credentials" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Create draft" }));
    await expect(canvas.getAllByText("Select at least one Class.").length).toBeGreaterThan(0);
  },
};

export const DeploymentIssuer: Story = {
  render: () => <Example kind="deployment" initial="issue" />,
};

export const Unauthorized: Story = {
  render: () => (
    <CredentialAdministrationPage
      kind="class"
      backHref="#class"
      authorized={false}
      responsibilities={[]}
      onResponsibilityChange={() => {}}
      definitions={{ kind: "not-loaded", message: "" }}
      definitionItems={[]}
    />
  ),
};

export const LoadingDefinitions: Story = {
  render: () => (
    <CredentialAdministrationPage
      kind="class"
      backHref="#class"
      authorized
      responsibilities={responsibilities}
      responsibility="approve"
      onResponsibilityChange={() => {}}
      definitions={{ kind: "loading", message: "Loading authorized credential definitions." }}
      definitionItems={[]}
    />
  ),
};
