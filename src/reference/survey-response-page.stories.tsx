import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SurveyInvitationPage } from "../index";

const meta = { title: "07 Product pages/Shared/Survey response", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [response, setResponse] = useState("");
  return (
    <SurveyInvitationPage
      title="Workshop feedback"
      question="What helped you learn?"
      open
      savedResponse={response}
      onSubmit={setResponse}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };

export const RedeemedInvitation: Story = {
  render: () => (
    <SurveyInvitationPage
      title="Workshop feedback"
      question="What helped you learn?"
      open
      savedResponse="Useful practice."
      singleSubmission
      onSubmit={() => {}}
    />
  ),
};
