import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  SurveyAdministrationPage,
  type SurveyBranchDraft,
  type SurveyCampaignDraft,
  type SurveyCampaignOpeningDraft,
  type SurveyDefinitionDraft,
  type SurveyInvitationDraft,
  type SurveyPublicationDraft,
  type SurveyQuestionDraft,
  type SurveyQuestionReceipt,
} from "../index";
import { useExampleCommand } from "./fixtures/command-form-example";
import { recordChoices } from "./fixtures/record-choices";

const meta = {
  title: "07 Product pages/Administration/Survey administration",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <SurveyAdministrationPage
      title="Workshop survey"
      open={flag}
      responseCount={0}
      onOpenChange={setFlag}
      onPreview={() => {}}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };

export const PublishedVersion: Story = {
  render: () => (
    <SurveyAdministrationPage
      title="Workshop survey"
      open={false}
      responseCount={0}
      onOpenChange={() => {}}
      onPreview={() => {}}
      workflow={{
        status: "Published version",
        question: "What helped you learn?",
        action: "Create campaign",
        invitationIssued: false,
        onAdvance: () => {},
      }}
    />
  ),
};

const confirm = { key: "confirmed", message: "Confirm the action first." } as const;

function Commands() {
  const [receipts, setReceipts] = useState<SurveyQuestionReceipt[]>([]);
  const definition = useExampleCommand<SurveyDefinitionDraft>({
    initial: { code: "", title: "", purpose: "feedback", locale: "en-US" },
    required: ["code", "title", "purpose", "locale"],
    accept: () => {
      question.reset({ ...question.draft, versionId: "sv-7" });
      publication.reset({ ...publication.draft, versionId: "sv-7" });
      return { detail: "Changes saved.", receipt: [{ label: "Version", value: "sv-7" }] };
    },
  });
  const question = useExampleCommand<SurveyQuestionDraft>({
    initial: {
      versionId: "",
      key: "",
      position: "1",
      prompt: "",
      kind: "text",
      options: "",
      minimum: "1",
      maximum: "5",
      required: false,
    },
    required: ["versionId", "key", "position", "prompt"],
    accept: (draft) => {
      setReceipts((current) => [...current, { id: "q-" + draft.key, position: draft.position, prompt: draft.prompt }]);
      return { detail: "Changes saved." };
    },
  });
  const branch = useExampleCommand<SurveyBranchDraft>({
    initial: { versionId: "", sourceId: "", targetId: "", valueKind: "string", value: "" },
    required: ["versionId", "sourceId", "targetId", "value"],
    accept: () => ({ detail: "Changes saved." }),
  });
  const publication = useExampleCommand<SurveyPublicationDraft>({
    initial: { versionId: "", confirmed: false },
    required: ["versionId"],
    confirm,
    accept: () => ({ detail: "Changes saved." }),
  });
  const campaign = useExampleCommand<SurveyCampaignDraft>({
    initial: {
      versionId: "",
      scopeId: "",
      mode: "anonymous",
      startsAt: "",
      endsAt: "",
      minCellSize: "5",
      confirmed: false,
    },
    required: ["versionId", "scopeId", "startsAt", "minCellSize"],
    confirm,
    accept: () => ({ detail: "Changes saved." }),
  });
  const opening = useExampleCommand<SurveyCampaignOpeningDraft>({
    initial: { campaignId: "", confirmed: false },
    required: ["campaignId"],
    confirm,
    accept: () => ({ detail: "Changes saved." }),
  });
  const invitation = useExampleCommand<SurveyInvitationDraft>({
    initial: { campaignId: "", recipientId: "", expiresAt: "", confirmed: false },
    required: ["campaignId", "recipientId", "expiresAt"],
    confirm,
    accept: () => ({ detail: "Invitation recorded. External delivery is not confirmed." }),
  });
  const versions = question.draft.versionId
    ? [{ value: question.draft.versionId, label: definition.draft.title, description: "Draft, version 1" }]
    : [];
  const campaigns = [{ value: "survey-spring", label: "Spring feedback", description: "Not open yet" }];
  return (
    <SurveyAdministrationPage
      presentation="commands"
      campaignsHref="#campaigns"
      definition={definition}
      question={{ ...question, choices: { versionId: versions } }}
      questionReceipts={receipts}
      branch={{ ...branch, choices: { versionId: versions } }}
      publication={{ ...publication, choices: { versionId: versions } }}
      campaign={{ ...campaign, choices: { versionId: versions, scopeId: recordChoices.organizations } }}
      opening={{ ...opening, choices: { campaignId: campaigns } }}
      invitation={{ ...invitation, choices: { campaignId: campaigns, recipientId: recordChoices.learners } }}
    />
  );
}

/** Author a draft, add a question and see its receipt; the new survey is chosen in the next forms. */
export const AuthoringCommands: Story = {
  render: () => <Commands />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const draft = within(canvas.getByRole("form", { name: "Create survey draft" }));
    await userEvent.type(draft.getByRole("textbox", { name: /Survey code/ }), "WS-FEEDBACK");
    await userEvent.type(draft.getByRole("textbox", { name: /^Title/ }), "Workshop feedback");
    await userEvent.click(draft.getByRole("button", { name: "Create draft" }));
    await expect(draft.getByText("sv-7")).toBeVisible();
    const question = within(canvas.getByRole("form", { name: "Add question" }));
    await expect(question.getByRole("combobox", { name: /^Survey/ })).toHaveDisplayValue(/Workshop feedback/);
    await userEvent.type(question.getByRole("textbox", { name: /Question key/ }), "helped");
    await userEvent.type(question.getByRole("textbox", { name: /^Question(?! key)/ }), "What helped you learn?");
    await userEvent.click(question.getByRole("button", { name: "Add question" }));
    await expect(canvas.getByRole("list", { name: "Questions added" })).toHaveTextContent("1. What helped you learn?");
  },
};

export const CommandsUnavailable: Story = {
  render: () => <SurveyAdministrationPage presentation="commands" unavailable />,
};
