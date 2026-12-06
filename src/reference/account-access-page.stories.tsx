import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AccountAccessPage, Button, Notice } from "../index";

const meta = {
  title: "07 Reference experiences/Account access",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function LegacyAccessExample() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [outcome, setOutcome] = useState<"idle" | "link" | "signed-in" | "invalid">("idle");
  const [destination, setDestination] = useState("");
  const demo = email.toLowerCase() === "learner@example.test";
  function updateEmail(value: string) {
    setEmail(value);
    setCode("");
    setOutcome("idle");
    setDestination("");
  }
  return (
    <AccountAccessPage
      title="Access Becomuna"
      subtitle="Fictional account access demonstration. No real credentials or email are used."
      method={demo ? "access-code" : "access-link"}
      email={email}
      credential={code}
      onEmailChange={updateEmail}
      onCredentialChange={(value) => {
        setCode(value);
        setOutcome("idle");
      }}
      onSubmit={() => {
        setOutcome(demo ? (code === "000000" ? "signed-in" : "invalid") : email.includes("@") ? "link" : "invalid");
      }}
      emailError={outcome === "invalid" && !demo ? "Enter an email address." : undefined}
      credentialError={outcome === "invalid" && demo ? "Access code is incorrect." : undefined}
      submitLabel={outcome === "link" ? "Resend access link" : undefined}
      feedback={
        outcome === "link" ? (
          <Notice>If this fictional address is eligible, an access link would be requested.</Notice>
        ) : outcome === "signed-in" ? (
          <Notice tone="success">Fictional learner selected.</Notice>
        ) : destination ? (
          <Notice>{destination} destination selected. The reference application owns navigation.</Notice>
        ) : undefined
      }
      secondaryActions={
        <>
          <Button variant="outline" onClick={() => setDestination("Personal registration")}>
            Create a personal account
          </Button>
          <Button variant="outline" onClick={() => setDestination("Site creation")}>
            Create a site
          </Button>
          <Button variant="ghost" onClick={() => setDestination("Program discovery")}>
            Explore programs and locations
          </Button>
          <Button variant="ghost" onClick={() => updateEmail("learner@example.test")}>
            Use fictional learner
          </Button>
        </>
      }
    />
  );
}

export const LegacyAccessInteractive: Story = {
  render: () => <LegacyAccessExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByRole("textbox", { name: "Email address" });
    await userEvent.type(email, "visitor@example.test");
    await userEvent.keyboard("{Enter}");
    await expect(await canvas.findByRole("button", { name: "Resend access link" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Use fictional learner" }));
    await expect(canvas.getByRole("button", { name: "Sign in" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Resend access link" })).not.toBeInTheDocument();
    const code = canvas.getByLabelText("Access code");
    await userEvent.type(code, "123456");
    await userEvent.click(canvas.getByRole("button", { name: "Sign in" }));
    await expect(code).toHaveAttribute("aria-invalid", "true");
    await userEvent.clear(code);
    await userEvent.type(code, "000000");
    await userEvent.keyboard("{Enter}");
    await expect(await canvas.findByText("Fictional learner selected.")).toBeVisible();
  },
};
