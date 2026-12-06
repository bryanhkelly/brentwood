import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Panel, PersonProfilePage, RecordFacts, type PersonProfileData } from "../index";

const meta = {
  title: "07 Product pages/Shared/Person profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const teacher: PersonProfileData = {
  name: "Jordan Williams",
  subtitle: "Instructor · Central Learning Center",
  biography: "Jordan helps learners develop practical digital skills and confidence using technology.",
  expertise: ["Digital literacy", "Responsible AI", "Adult learning"],
  facts: [{ label: "Teaching location", value: "Central Learning Center" }],
  connections: [{ id: "site", name: "Taylor Brooks", detail: "Site coordinator" }],
};

function Teacher() {
  const [tab, setTab] = useState("overview");
  return (
    <PersonProfilePage
      state={{ kind: "ready", profile: teacher }}
      tabs={[
        {
          id: "classes",
          label: "Classes",
          content: (
            <Panel title="Teaching assignments">
              <RecordFacts items={[{ label: "Class", value: "AI & Digital Skills" }]} />
            </Panel>
          ),
        },
      ]}
      selectedTab={tab}
      onTabChange={setTab}
    />
  );
}
export const Instructor: Story = {
  render: () => <Teacher />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Jordan Williams");
    await userEvent.click(canvas.getByRole("tab", { name: "Classes" }));
    await expect(canvas.getByText("AI & Digital Skills")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Edit profile" })).not.toBeInTheDocument();
  },
};
export const Learner: Story = {
  render: () => (
    <PersonProfilePage
      state={{
        kind: "ready",
        profile: {
          name: "Alex Morgan",
          subtitle: "Learner",
          biography: "Interested in digital creativity and problem solving.",
          connections: [{ id: "teacher", name: "Jordan Williams", detail: "Instructor" }],
        },
      }}
    />
  ),
};
export const Guardian: Story = {
  render: () => (
    <PersonProfilePage
      state={{
        kind: "ready",
        profile: {
          name: "Casey Morgan",
          subtitle: "Guardian",
          connections: [{ id: "learner", name: "Alex Morgan", detail: "Authorized learner relationship" }],
        },
      }}
    />
  ),
};
export const Staff: Story = {
  render: () => (
    <PersonProfilePage
      state={{
        kind: "ready",
        profile: {
          name: "Taylor Brooks",
          subtitle: "Site coordinator",
          facts: [{ label: "Workspace", value: "Central Learning Center" }],
        },
      }}
    />
  ),
};
export const Restricted: Story = {
  render: () => <PersonProfilePage state={{ kind: "restricted", message: "This profile is not available." }} />,
};
export const Loading: Story = { render: () => <PersonProfilePage state={{ kind: "loading" }} /> };
export const Error: Story = {
  render: () => <PersonProfilePage state={{ kind: "error", message: "Profile could not be loaded." }} />,
};
export const VisualReview: Story = { render: () => <Teacher /> };
