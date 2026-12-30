import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AccountAccessPage, Button, Notice, PageFrame, PageHeader, type SiteFoundingDraft } from "../index";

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

/** The checklist a host supplies for a chosen password; the host owns the rules. */
function passwordChecklist({ value, confirmation }: { value: string; confirmation: string }) {
  return {
    requirements: [
      { label: "At least 12 characters", met: value.length >= 12 },
      { label: "No spaces at the start or end", met: value !== "" && value.trim() === value },
    ],
    confirmationRequirements: [{ label: "Passwords match", met: value !== "" && value === confirmation }],
  };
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
  const [password, setPassword] = useState({ value: "", confirmation: "" });
  const [passwordErrors, setPasswordErrors] = useState<{ error?: string; confirmationError?: string }>({});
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
    setPassword({ value: "", confirmation: "" });
    setPasswordErrors({});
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
      newPassword={
        view === "invitation"
          ? {
              ...password,
              ...passwordErrors,
              onChange: (value) => {
                setPassword({ ...password, value });
                setPasswordErrors({});
              },
              onConfirmationChange: (confirmation) => {
                setPassword({ ...password, confirmation });
                setPasswordErrors({});
              },
              ...passwordChecklist(password),
            }
          : undefined
      }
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
          if (password.value.length < 12) {
            setPasswordErrors({ error: "Use at least 12 characters." });
          } else if (password.value !== password.confirmation) {
            setPasswordErrors({ confirmationError: "The passwords do not match." });
          } else if (email === "invited@example.test" && invitationCode === "fictional-invitation") {
            setView("home");
          } else {
            setFeedback("The fictional email address or invitation code is invalid.");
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
    await userEvent.click(canvas.getByRole("button", { name: /^Accept invitation$/ }));
    await expect(canvas.getByRole("button", { name: "Accept access invitation" })).toBeDisabled();
    await userEvent.type(canvas.getByLabelText("Email address"), "invited@example.test");
    await userEvent.type(canvas.getByLabelText(/Invitation code/), "fictional-invitation");
    const password = canvas.getByLabelText(/^Choose a password/);
    const confirmation = canvas.getByLabelText(/^Confirm password/);
    const accept = canvas.getByRole("button", { name: "Accept access invitation" });
    const item = (label: string) => canvas.getByText(label).closest("li");
    await expect(password).toHaveAccessibleDescription(/At least 12 characters \(not met\)/);
    await expect(password).toHaveAttribute("autocomplete", "new-password");
    await userEvent.type(password, "eleven-char");
    await expect(item("At least 12 characters")).toHaveAttribute("data-met", "false");
    await expect(item("No spaces at the start or end")).toHaveAttribute("data-met", "true");
    await userEvent.click(accept);
    await expect(password).toHaveAttribute("aria-invalid", "true");
    await expect(password).toHaveAccessibleDescription(/Use at least 12 characters\./);
    await userEvent.type(password, "-fictional");
    await expect(password).not.toHaveAttribute("aria-invalid");
    await expect(item("At least 12 characters")).toHaveAttribute("data-met", "true");
    await expect(password).toHaveAccessibleDescription(/At least 12 characters \(met\)/);
    await expect(item("Passwords match")).toHaveAttribute("data-met", "false");
    await userEvent.type(confirmation, "something-else");
    await userEvent.click(accept);
    await expect(confirmation).toHaveAttribute("aria-invalid", "true");
    await userEvent.clear(confirmation);
    await userEvent.type(confirmation, "eleven-char-fictional");
    await expect(item("Passwords match")).toHaveAttribute("data-met", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Show passwords" }));
    await expect(confirmation).toHaveAttribute("type", "text");
    await userEvent.click(accept);
    await expect(canvas.getByRole("heading", { name: "Reference workspace" })).toBeVisible();
  },
};

const entryPoints = [
  { id: "invitation", prompt: "Have an invitation code?", label: "Accept an invitation", href: "#invitation" },
  { id: "site", prompt: "New to Becomuna?", label: "Create a site", href: "#site" },
];
const footerLinks = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
  { label: "Help", href: "#help" },
];

/** Password sign-in with an emailed-code alternative and password recovery, as an operational host composes it. */
function PasswordAccess() {
  const [method, setMethod] = useState<"password" | "email-code" | "password-reset">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [next, setNext] = useState({ value: "", confirmation: "" });
  const [notice, setNotice] = useState<{ tone: "info" | "success" | "danger"; text: string }>();
  const [confirmationError, setConfirmationError] = useState<string>();
  function choose(nextMethod: typeof method) {
    setMethod(nextMethod);
    setSent(false);
    setCode("");
    setPassword("");
    setNext({ value: "", confirmation: "" });
    setNotice(undefined);
    setConfirmationError(undefined);
  }
  const back = { label: "Back to sign in", onSelect: () => choose("password") };
  return (
    <AccountAccessPage
      title={
        method === "password-reset"
          ? "Reset your password"
          : method === "email-code"
            ? "Sign in with an email code"
            : "Sign in to Becomuna"
      }
      subtitle="Use the email address associated with your account. Fictional: nothing is sent."
      method={method}
      email={email}
      onEmailChange={setEmail}
      credential={password}
      onCredentialChange={setPassword}
      oneTimeCode={sent ? { value: code, onChange: setCode } : undefined}
      newPassword={
        sent && method === "password-reset"
          ? {
              ...next,
              onChange: (value) => setNext({ ...next, value }),
              onConfirmationChange: (confirmation) => setNext({ ...next, confirmation }),
              ...passwordChecklist(next),
              confirmationError,
            }
          : undefined
      }
      onSubmit={() => {
        if (method === "password") {
          setNotice(
            password === "correct horse battery"
              ? { tone: "success", text: "Fictional sign-in confirmed." }
              : { tone: "danger", text: "The email or password is incorrect." },
          );
          return;
        }
        if (!sent) {
          setSent(true);
          setNotice({
            tone: "info",
            text: "If this email is linked to an eligible account, check your inbox for an 8-digit code.",
          });
          return;
        }
        if (method === "password-reset" && next.value !== next.confirmation) {
          setConfirmationError("The passwords do not match.");
          return;
        }
        if (method === "password-reset") {
          choose("password");
          setNotice({ tone: "success", text: "Password updated. Sign in with your new password." });
          return;
        }
        setNotice({ tone: "success", text: "Fictional sign-in confirmed." });
      }}
      feedback={notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
      alternatives={
        method === "password"
          ? [
              { label: "Email me a code instead", onSelect: () => choose("email-code") },
              { label: "Forgot password?", onSelect: () => choose("password-reset") },
            ]
          : sent
            ? [{ label: "Send a new code", onSelect: () => setCode("") }, back]
            : [back]
      }
      entryPoints={method === "password" ? entryPoints : undefined}
      footerLinks={footerLinks}
    />
  );
}

export const PasswordCodeAndRecovery: Story = {
  render: () => <PasswordAccess />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Sign in to Becomuna", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Create a site" })).toHaveAttribute("href", "#site");
    await expect(canvas.getByRole("link", { name: "Accept an invitation" })).toHaveAttribute("href", "#invitation");
    const help = canvas.getByRole("navigation", { name: "Account help" });
    await expect(within(help).getByRole("link", { name: "Privacy" })).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Email address" }), "alex@example.test");
    await userEvent.type(canvas.getByLabelText("Password"), "wrong password");
    await userEvent.click(canvas.getByRole("button", { name: "Sign in" }));
    await expect(await canvas.findByText("The email or password is incorrect.")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Email me a code instead" }));
    await expect(canvas.getByRole("heading", { name: "Sign in with an email code", level: 1 })).toBeVisible();
    await expect(canvas.queryByLabelText("Password")).not.toBeInTheDocument();
    await expect(canvas.queryByRole("link", { name: "Create a site" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: "Email address" })).toHaveValue("alex@example.test");
    await userEvent.click(canvas.getByRole("button", { name: "Email me a code" }));
    await expect(await canvas.findByRole("textbox", { name: /One-time code/ })).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /One-time code/ }), "12345678");
    await userEvent.click(canvas.getByRole("button", { name: "Sign in" }));
    await expect(await canvas.findByText("Fictional sign-in confirmed.")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Back to sign in" }));
    await userEvent.click(canvas.getByRole("button", { name: "Forgot password?" }));
    await expect(canvas.getByRole("heading", { name: "Reset your password", level: 1 })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Email me a code" }));
    await userEvent.type(await canvas.findByRole("textbox", { name: /One-time code/ }), "12345678");
    await userEvent.type(canvas.getByLabelText(/^New password/), "a fictional new password");
    await userEvent.type(canvas.getByLabelText(/Confirm new password/), "a different password");
    await userEvent.click(canvas.getByRole("button", { name: "Reset password" }));
    await expect(canvas.getByLabelText(/Confirm new password/)).toHaveAttribute("aria-invalid", "true");
    await userEvent.clear(canvas.getByLabelText(/Confirm new password/));
    await userEvent.type(canvas.getByLabelText(/Confirm new password/), "a fictional new password");
    await userEvent.click(canvas.getByRole("button", { name: "Reset password" }));
    await expect(await canvas.findByText("Password updated. Sign in with your new password.")).toBeVisible();
    await expect(canvas.getByLabelText("Password")).toHaveValue("");
  },
};

/** A new person founds a site: its details and their names first, then the emailed code and a password. */
function SiteRegistration() {
  const [draft, setDraft] = useState<SiteFoundingDraft>({
    siteName: "",
    organizationName: "",
    delivery: "in-person",
    timeZone: "America/Chicago",
  });
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState({ value: "", confirmation: "" });
  const [siteNameError, setSiteNameError] = useState<string>();
  const [created, setCreated] = useState(false);
  if (created)
    return (
      <Notice tone="success">
        {draft.siteName} created. The host would open its Launch Studio, signed in as its administrator.
      </Notice>
    );
  return (
    <AccountAccessPage
      title="Create your site"
      subtitle="Start with the basics. Launch Studio guides you through the rest. Fictional: nothing is created."
      method="site-registration"
      site={{
        draft,
        onChange: (next) => {
          setDraft(next);
          setSiteNameError(undefined);
        },
        siteNameError,
      }}
      registration={{ firstName, lastName, onFirstNameChange: setFirstName, onLastNameChange: setLastName }}
      email={email}
      onEmailChange={setEmail}
      oneTimeCode={sent ? { value: code, onChange: setCode } : undefined}
      newPassword={
        sent
          ? {
              ...password,
              onChange: (value) => setPassword({ ...password, value }),
              onConfirmationChange: (confirmation) => setPassword({ ...password, confirmation }),
              ...passwordChecklist(password),
            }
          : undefined
      }
      onSubmit={() => {
        if (!sent) {
          if (draft.siteName.trim().length < 2) {
            setSiteNameError("Enter a site name of at least 2 characters.");
            return;
          }
          setSent(true);
          return;
        }
        setCreated(true);
      }}
      feedback={
        sent ? <Notice>If {email} can be used for a new account, we sent it an 8-digit code.</Notice> : undefined
      }
      alternatives={sent ? [{ label: "Change details", onSelect: () => setSent(false) }] : undefined}
      entryPoints={
        sent ? undefined : [{ id: "sign-in", prompt: "Already have an account?", label: "Sign in", href: "#" }]
      }
      footerLinks={footerLinks}
    />
  );
}

export const SiteRegistrationJourney: Story = {
  render: () => <SiteRegistration />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Create your site", level: 1 })).toBeVisible();
    await expect(canvas.queryByRole("checkbox", { name: /I am at least 18/ })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Email me a code" }));
    await expect(canvas.getByRole("textbox", { name: /Site name/ })).toHaveAttribute("aria-invalid", "true");
    await userEvent.type(canvas.getByRole("textbox", { name: /Site name/ }), "Harbor Learning Center");
    await userEvent.type(canvas.getByRole("textbox", { name: /Organization name/ }), "Harbor Community Church");
    await userEvent.click(canvas.getByRole("radio", { name: "Online" }));
    await userEvent.type(canvas.getByRole("textbox", { name: /First name/ }), "Rosa");
    await userEvent.type(canvas.getByRole("textbox", { name: /Last name/ }), "Ortiz");
    await userEvent.type(canvas.getByRole("textbox", { name: "Email address" }), "rosa@example.test");
    await userEvent.click(canvas.getByRole("button", { name: "Email me a code" }));
    await expect(await canvas.findByText(/we sent it an 8-digit code/)).toBeVisible();
    await expect(canvas.queryByRole("textbox", { name: /Site name/ })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Change details" }));
    await expect(canvas.getByRole("textbox", { name: /Site name/ })).toHaveValue("Harbor Learning Center");
    await expect(canvas.getByRole("radio", { name: "Online" })).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Email me a code" }));
    await userEvent.type(await canvas.findByRole("textbox", { name: /One-time code/ }), "12345678");
    await userEvent.type(canvas.getByLabelText(/^Choose a password/), "a fictional new password");
    await userEvent.type(canvas.getByLabelText(/^Confirm password/), "a fictional new password");
    await userEvent.click(canvas.getByRole("button", { name: "Create site" }));
    await expect(await canvas.findByText(/Harbor Learning Center created/)).toBeVisible();
  },
};

function MinorRegistration() {
  const [birthDate, setBirthDate] = useState("");
  const [step, setStep] = useState<"age" | "child" | "teen">("age");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const names = { firstName, lastName, onFirstNameChange: setFirstName, onLastNameChange: setLastName };
  if (sent) return <Notice tone="success">We asked {email}.</Notice>;
  if (step === "age")
    return (
      <AccountAccessPage
        title="Create your account"
        method="age-check"
        birthDate={{ value: birthDate, onChange: setBirthDate, error }}
        email=""
        onEmailChange={() => undefined}
        onSubmit={() => {
          if (!birthDate) return setError("Enter your birth date.");
          setError(undefined);
          setStep(birthDate > "2014" ? "child" : "teen");
        }}
      />
    );
  return (
    <AccountAccessPage
      title="Create your account"
      method={step === "child" ? "guardian-request" : "site-registration"}
      submitLabel={step === "child" ? undefined : "Email me a code"}
      registration={
        step === "child"
          ? names
          : { ...names, guardianEmail: { value: guardianEmail, onChange: setGuardianEmail, error } }
      }
      email={email}
      onEmailChange={setEmail}
      onSubmit={() => {
        if (step === "teen" && !guardianEmail) return setError("Enter a parent's or guardian's email.");
        setSent(true);
      }}
    />
  );
}

/** A child gives a first name and a parent's email, and nothing else. */
export const ChildAsksGuardian: Story = {
  render: () => <MinorRegistration />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("textbox", { name: /mail/ })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.getByLabelText(/^Birth date/)).toHaveAttribute("aria-invalid", "true");
    await userEvent.type(canvas.getByLabelText(/^Birth date/), "2017-05-04");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.queryByRole("textbox", { name: /Last name/ })).not.toBeInTheDocument();
    await userEvent.type(canvas.getByRole("textbox", { name: /First name/ }), "Mia");
    await userEvent.type(canvas.getByRole("textbox", { name: "Parent or guardian's email" }), "rosa@example.test");
    await userEvent.click(canvas.getByRole("button", { name: "Ask my parent" }));
    await expect(await canvas.findByText("We asked rosa@example.test.")).toBeVisible();
  },
};

/** A teenager uses their own email and names a parent. */
export const TeenNamesGuardian: Story = {
  render: () => <MinorRegistration />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/^Birth date/), "2011-05-04");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Email address" }), "teo@example.test");
    await userEvent.click(canvas.getByRole("button", { name: "Email me a code" }));
    const guardian = canvas.getByRole("textbox", { name: /Parent or guardian's email/ });
    await expect(guardian).toHaveAttribute("aria-invalid", "true");
    await userEvent.type(guardian, "rosa@example.test");
    await userEvent.click(canvas.getByRole("button", { name: "Email me a code" }));
    await expect(await canvas.findByText("We asked teo@example.test.")).toBeVisible();
  },
};

function UsernameSignIn() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  return (
    <AccountAccessPage
      method="password"
      acceptsUsername
      email={identifier}
      credential={password}
      onEmailChange={setIdentifier}
      onCredentialChange={setPassword}
      onSubmit={() => undefined}
    />
  );
}

/** A child signs in with the username their parent chose. */
export const SignInWithUsername: Story = {
  render: () => <UsernameSignIn />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const identifier = canvas.getByRole("textbox", { name: "Email or username" });
    await userEvent.type(identifier, "mia-ortiz");
    await expect(identifier).toHaveValue("mia-ortiz");
    await expect(identifier).toHaveAttribute("type", "text");
  },
};
