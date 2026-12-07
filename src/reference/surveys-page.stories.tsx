import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SurveyAdministrationPage } from "../index";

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
