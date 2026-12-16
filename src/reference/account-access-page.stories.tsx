import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AccountAccessPage, Button, Notice, PageFrame, PageHeader } from "../index";

const meta = {
  title: "07 Product pages/Shared/Account access",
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
    await expect(canvas.getByRole("heading", { name: "Access Becomuna", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Account access" })).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: "Account access" })).not.toBeInTheDocument();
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

function AccountJourney() {
  const [view, setView] = useState<"sign-in" | "registration" | "verification" | "invitation" | "home">("sign-in");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [invitationCode, setInvitationCode] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [available, setAvailable] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [emailError, setEmailError] = useState<string>();
  function signOut() {
    setView("sign-in");
    setAvailable(false);
    setFeedback("");
    setEmailError(undefined);
    setEmail("");
    setFirstName("");
    setLastName("");
    setAdultConfirmed(false);
    setInvitationCode("");
    setAccessCode("");
  }
  if (view === "home") {
    return (
      <PageFrame width="reading">
        <PageHeader title="Reference workspace" subtitle="Fictional session; no actual account was created." />
        <Button onClick={signOut}>Sign out</Button>
      </PageFrame>
    );
  }
  return (
    <AccountAccessPage
      title={
        view === "registration"
          ? "Create a personal account"
          : view === "verification"
            ? "Confirm access"
            : view === "invitation"
              ? "Accept invitation"
              : "Sign in"
      }
      subtitle="Synthetic account journey. No messages are sent and no actual identity is created."
      method={view === "sign-in" ? "access-link" : view}
      email={email}
      emailError={emailError}
      invitation={{ code: invitationCode, onCodeChange: setInvitationCode }}
      credential={accessCode}
      onCredentialChange={setAccessCode}
      onEmailChange={(value) => {
        setEmail(value);
        setEmailError(undefined);
        setFeedback("");
      }}
      registration={{
        firstName,
        lastName,
        adultConfirmed,
        onFirstNameChange: setFirstName,
        onLastNameChange: setLastName,
        onAdultConfirmedChange: setAdultConfirmed,
      }}
      verificationAvailable={available}
      onSubmit={() => {
        if (view === "invitation") {
          if (
            email === "invited@example.test" &&
            invitationCode === "fictional-invitation" &&
            accessCode.length >= 12
          ) {
            setView("home");
          } else {
            setFeedback("The fictional invitation or access code is invalid.");
          }
          return;
        }
        if (view === "verification") {
          if (available) setView("home");
          return;
        }
        if (!email.endsWith("@example.test")) {
          setEmailError("Use a fictional example.test email address.");
          return;
        }
        if (view === "registration" && (!firstName.trim() || !lastName.trim())) {
          setFeedback("Enter both fictional names.");
          return;
        }
        setAvailable(true);
        setFeedback("");
        setView("verification");
      }}
      feedback={feedback ? <Notice tone="attention">{feedback}</Notice> : undefined}
      secondaryActions={
        view === "sign-in" ? (
          <>
            <Button variant="outline" onClick={() => setView("registration")}>
              Create a personal account
            </Button>
            <Button variant="outline" onClick={() => setView("invitation")}>
              Accept invitation
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setAvailable(false);
                setView("verification");
              }}
            >
              Preview missing access link
            </Button>
          </>
        ) : (
          <Button
            variant="outline"
            onClick={() => {
              setFeedback("");
              setEmailError(undefined);
              setView("sign-in");
            }}
          >
            {view === "verification" ? "Request a new access link" : "Return to sign in"}
          </Button>
        )
      }
    />
  );
}

export const RegistrationAndVerification: Story = {
  render: () => <AccountJourney />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Preview missing access link" }));
    await expect(canvas.getByRole("button", { name: "Sign in securely" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Request a new access link" }));
    await userEvent.click(canvas.getByRole("button", { name: "Create a personal account" }));
    await expect(canvas.getByRole("button", { name: "Continue" })).toBeDisabled();
    await userEvent.type(canvas.getByLabelText(/First name/), "Alex");
    await userEvent.type(canvas.getByLabelText(/Last name/), "Morgan");
    await userEvent.type(canvas.getByRole("textbox", { name: "Email address" }), "alex@example.test");
    await userEvent.click(canvas.getByRole("checkbox", { name: /I am at least 18/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.getByRole("heading", { name: "Confirm access", level: 1 })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Sign in securely" }));
    await expect(canvas.getByRole("heading", { name: "Reference workspace" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Sign out" }));
    await expect(canvas.getByRole("heading", { name: "Sign in", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Email address" })).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: "Accept invitation", exact: true }));
    await expect(canvas.getByRole("button", { name: "Accept access invitation" })).toBeDisabled();
    await userEvent.type(canvas.getByLabelText("Email address"), "invited@example.test");
    await userEvent.type(canvas.getByLabelText(/Invitation code/), "fictional-invitation");
    await userEvent.type(canvas.getByLabelText("Access code"), "fictional-access-code");
    await userEvent.click(canvas.getByRole("button", { name: "Accept access invitation" }));
    await expect(canvas.getByRole("heading", { name: "Reference workspace" })).toBeVisible();
  },
};
