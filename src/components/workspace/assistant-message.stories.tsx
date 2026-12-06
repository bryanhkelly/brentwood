import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AssistantMessage, type AssistantProposal } from "./assistant-message";
import { Stack } from "../ui/layout";

const meta = { title: "03 Components/Assistant message" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [proposal, setProposal] = useState<AssistantProposal>({
    id: "p1",
    summary: "Draft a reminder to complete attendance.",
    state: "proposed",
    details: "Decision only. No message is sent.",
  });
  return (
    <Stack className="max-w-xl bg-background p-4 text-foreground">
      <AssistantMessage author="user" body="Help me remind facilitators to finish attendance." />
      <AssistantMessage
        author="assistant"
        body="I can prepare a reminder draft. Confirm before anything is sent."
        evidence={[{ id: "e1", label: "Attendance policy excerpt" }]}
        proposal={proposal}
        onReview={() => setProposal((current) => ({ ...current, state: "confirmed" }))}
        onDecline={() => setProposal((current) => ({ ...current, state: "declined" }))}
      />
    </Stack>
  );
}

export const DecisionRequired: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Decision required")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Review action" }));
    await expect(canvas.getByText("Decision confirmed")).toBeVisible();
  },
};
