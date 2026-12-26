import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  CompletionPolicyPage,
  type CompletionPolicyAdoptionDraft,
  type CompletionPolicyDraft,
  type PageCommandState,
} from "../index";
import { recordChoices } from "./fixtures/record-choices";

const meta = {
  title: "07 Product pages/Administration/Completion policies",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const policyDraft: CompletionPolicyDraft = {
  ownerId: "organization-1",
  code: "",
  revision: "1",
  requiresCourseCompletion: false,
  requiresVerifiedTime: false,
  minimumVerifiedMinutes: "",
  rules: [],
};
const adoptionDraft: CompletionPolicyAdoptionDraft = { classId: "", policyId: "", validFrom: "" };

const requirements = [
  { value: "final-project", label: "Finish the final project" },
  { value: "survey", label: "Answer the closing survey" },
];

function Example() {
  const [policy, setPolicy] = useState(policyDraft);
  const [published, setPublished] = useState<PageCommandState>({ kind: "idle" });
  const [adoption, setAdoption] = useState(adoptionDraft);
  const [adopted, setAdopted] = useState<PageCommandState>({ kind: "idle" });
  return (
    <CompletionPolicyPage
      publication={{
        draft: policy,
        onDraftChange: (next) => {
          setPolicy(next);
          setPublished({ kind: "idle" });
        },
        command: published,
        owners: recordChoices.organizations,
        requirements,
        onSubmit: () => setPublished({ kind: "accepted", detail: "Completion policy published." }),
      }}
      adoption={{
        draft: adoption,
        onDraftChange: (next) => {
          setAdoption(next);
          setAdopted({ kind: "idle" });
        },
        command: adopted,
        classes: recordChoices.classes,
        policies: [{ value: "policy-1", label: "Noncredit completion", description: "Version 1" }],
        onSubmit: () =>
          setAdopted({ kind: "failed", detail: "Changes were not saved. This class has already started." }),
      }}
    />
  );
}

export const Reference: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Completion rules" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Publish rules" }));
    await expect(canvas.getByText("Enter a code for these rules.")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /Rules code/ }), "noncredit-completion");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Finish the final project" }));
    await userEvent.click(canvas.getByRole("button", { name: "Publish rules" }));
    await expect(canvas.getByText("Completion policy published.")).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /^Class/ }), "class-1");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /^Completion rules/ }), "policy-1");
    await userEvent.click(canvas.getByRole("button", { name: "Use these rules" }));
    await expect(canvas.getByText("Changes were not saved. This class has already started.")).toBeVisible();
  },
};

export const NotConnected: Story = {
  render: () => (
    <CompletionPolicyPage
      connected={false}
      publication={{
        draft: policyDraft,
        onDraftChange: () => {},
        command: { kind: "idle" },
        onSubmit: () => {},
        owners: [],
      }}
      adoption={{
        draft: adoptionDraft,
        onDraftChange: () => {},
        command: { kind: "idle" },
        onSubmit: () => {},
        classes: [],
        policies: [],
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Sign in to continue")).toBeVisible();
  },
};
