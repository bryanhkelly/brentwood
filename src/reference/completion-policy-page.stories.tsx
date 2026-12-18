import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  CompletionPolicyPage,
  type CompletionPolicyAdoptionDraft,
  type CompletionPolicyDraft,
  type PageCommandState,
} from "../index";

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
  rules: "{}",
};
const adoptionDraft: CompletionPolicyAdoptionDraft = { classId: "", policyId: "", validFrom: "" };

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
        onSubmit: () => setPublished({ kind: "accepted", detail: "Completion policy published." }),
      }}
      adoption={{
        draft: adoption,
        onDraftChange: (next) => {
          setAdoption(next);
          setAdopted({ kind: "idle" });
        },
        command: adopted,
        onSubmit: () => setAdopted({ kind: "failed", detail: "Changes were not saved. The Class was not found." }),
      }}
    />
  );
}

export const Reference: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Completion and academic distinction" })).toBeVisible();
    const rules = canvas.getByRole("textbox", { name: /Additional rules JSON/ });
    await userEvent.clear(rules);
    await userEvent.type(rules, "[[");
    await userEvent.click(canvas.getByRole("button", { name: "Publish policy" }));
    await expect(canvas.getByText("Enter the policy code.")).toBeVisible();
    await expect(canvas.getByText("Enter the additional rules as a JSON object, such as {}.")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /Policy code/ }), "noncredit-completion");
    await userEvent.clear(rules);
    await userEvent.click(canvas.getByRole("button", { name: "Publish policy" }));
    await expect(canvas.getByText("Enter the additional rules as a JSON object, such as {}.")).toBeVisible();
    await userEvent.type(rules, "{{}");
    await userEvent.click(canvas.getByRole("button", { name: "Publish policy" }));
    await expect(canvas.getByText("Completion policy published.")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /Class ID/ }), "class-1");
    await userEvent.type(canvas.getByRole("textbox", { name: /Policy ID/ }), "policy-1");
    await userEvent.click(canvas.getByRole("button", { name: "Adopt policy" }));
    await expect(canvas.getByText("Changes were not saved. The Class was not found.")).toBeVisible();
  },
};

export const NotConnected: Story = {
  render: () => (
    <CompletionPolicyPage
      connected={false}
      publication={{ draft: policyDraft, onDraftChange: () => {}, command: { kind: "idle" }, onSubmit: () => {} }}
      adoption={{ draft: adoptionDraft, onDraftChange: () => {}, command: { kind: "idle" }, onSubmit: () => {} }}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Connect an authorized session")).toBeVisible();
  },
};
