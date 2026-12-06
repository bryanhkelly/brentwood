import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ProfessionalProfilePage, type ProfessionalProfileDraft } from "../index";

const meta = {
  title: "07 Product pages/Shared/Professional profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const initial: ProfessionalProfileDraft = {
  displayName: "Jordan Williams",
  title: "Digital skills instructor",
  biography: "Helping community learners build confidence with technology.",
  expertise: "Digital literacy\nResponsible AI\nAdult learning",
};
function Example() {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [tab, setTab] = useState("overview");
  const [revision, setRevision] = useState(1);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  return (
    <ProfessionalProfilePage
      state={{
        kind: "ready",
        profile: {
          name: saved.displayName,
          subtitle: saved.title,
          biography: saved.biography,
          expertise: saved.expertise.split("\n"),
          status: { label: "Private version", tone: "neutral" },
        },
      }}
      draft={draft}
      onDraftChange={setDraft}
      dirty={dirty}
      onSave={() => {
        setSaved({ ...draft });
        setRevision((value) => value + 1);
      }}
      revisionLabel={"Saved version " + revision}
      savedMessage={!dirty && revision > 1 ? "Profile version saved." : undefined}
      selectedTab={tab}
      onTabChange={setTab}
    />
  );
}
export const Interactive: Story = {
  render: () => <Example />,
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
export const VisualReview: Story = { render: () => <Example /> };
