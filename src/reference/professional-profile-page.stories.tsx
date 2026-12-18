import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { ProfessionalProfilePage, type ProfessionalProfileDraft } from "../index";
import { ProfessionalExample } from "./fixtures/professional-profile-page-example";

const meta = {
  title: "07 Product pages/Shared/Professional profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
  render: () => <ProfessionalExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Edit profile" }));
    const name = canvas.getByRole("textbox", { name: /Professional name/ });
    await userEvent.clear(name);
    await userEvent.type(name, "Jordan M. Williams");
    await userEvent.click(canvas.getByRole("button", { name: "Save profile version" }));
    await expect(canvas.getByText("Profile version saved.")).toBeVisible();
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Jordan M. Williams");
    await expect(canvas.queryByRole("tab", { name: "Publication" })).not.toBeInTheDocument();
  },
};
export const VisualReview: Story = { render: () => <ProfessionalExample /> };

const blank: ProfessionalProfileDraft = { displayName: "", title: "", biography: "", expertise: "" };

function EditorExample() {
  const [saved, setSaved] = useState<ProfessionalProfileDraft | undefined>();
  const [revision, setRevision] = useState(0);
  const [draft, setDraft] = useState(blank);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved ?? blank);
  return (
    <ProfessionalProfilePage
      presentation="editor"
      state={saved ? { kind: "ready", profile: { name: saved.displayName, subtitle: saved.title } } : { kind: "ready" }}
      draft={draft}
      onDraftChange={setDraft}
      dirty={dirty}
      onSave={() => {
        setSaved({ ...draft });
        setRevision((value) => value + 1);
      }}
      revisionLabel={saved ? "Current saved version: " + revision + "." : undefined}
      savedMessage={saved && !dirty ? "Professional profile saved." : undefined}
      selectedTab="edit"
      onTabChange={() => {}}
    />
  );
}

/** The private-version editor alone, starting before the person has a profile. */
export const Editor: Story = {
  render: () => <EditorExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "My professional profile", level: 1 })).toBeVisible();
    await expect(canvas.getByText(/You have not created a professional profile yet\./)).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /Professional name/ }), "Jordan Williams");
    await userEvent.type(canvas.getByRole("textbox", { name: /Professional title/ }), "Program facilitator");
    await userEvent.click(canvas.getByRole("button", { name: "Save profile version" }));
    await expect(await canvas.findByText("Professional profile saved.")).toBeVisible();
    await expect(canvas.getByText(/Current saved version: 1\./)).toBeVisible();
    await expect(canvas.queryByRole("tab")).not.toBeInTheDocument();
  },
};

export const EditorRestricted: Story = {
  render: () => (
    <ProfessionalProfilePage
      presentation="editor"
      state={{
        kind: "restricted",
        message: "Restore your own account context to manage your professional profile.",
      }}
      selectedTab="edit"
      onTabChange={() => {}}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText("Restore your own account context to manage your professional profile."),
    ).toBeVisible();
  },
};
