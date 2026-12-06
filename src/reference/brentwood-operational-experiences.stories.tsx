import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, Field, FormErrorSummary, Inline, Input, PageFrame, PageHeader, Stack, Notice } from "../index";
import {
  CampaignOperations,
  OperationalReporting,
  PlatformAdministration,
  ProfessionalServices,
} from "./fixtures/operational-examples";

const meta = {
  title: "07 Product pages/Administration/Operational completeness",
  id: "07-reference-experiences-operational-completeness",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function AccountLifecycle() {
  const [view, setView] = useState<"sign-in" | "recovery" | "expired">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [recovery, setRecovery] = useState<"idle" | "pending" | "sent" | "invalid">("idle");
  const [signIn, setSignIn] = useState<"idle" | "pending" | "success" | "invalid">("idle");
  const [session, setSession] = useState<"active" | "expired" | "restored">("active");
  const summaryRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (view === "sign-in" && signIn === "invalid") summaryRef.current?.focus();
  }, [view, signIn]);
  function submitSignIn() {
    setSignIn("pending");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setSignIn(email.includes("@") && password === "correct-password" ? "success" : "invalid");
    }, 500);
  }
  function submitRecovery() {
    setRecovery("pending");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRecovery(email.includes("@") ? "sent" : "invalid"), 500);
  }
  const signInErrors =
    signIn === "invalid"
      ? [
          ...(!email.includes("@")
            ? [{ id: "account-email", label: "Email address", message: "Enter the email address for the account." }]
            : []),
          ...(password !== "correct-password"
            ? [{ id: "account-password", label: "Password", message: "Email or password is incorrect." }]
            : []),
        ]
      : [];
  return (
    <PageFrame width="reading" aria-labelledby="account-title">
      <PageHeader
        titleId="account-title"
        title={view === "sign-in" ? "Sign in" : view === "recovery" ? "Recover account" : "Session expired"}
        eyebrow="Account access"
        subtitle="Illustrative account presentation. Identity provider and authorization belong to the application."
      />
      <Stack gap="relaxed">
        {view === "expired" && (
          <Notice tone="attention">Your session expired. Saved page context can be restored after sign-in.</Notice>
        )}
        {view === "recovery" && (
          <Notice>Enter an account email address. Never disclose whether an account exists.</Notice>
        )}
        {view === "sign-in" && signInErrors.length > 0 && <FormErrorSummary ref={summaryRef} errors={signInErrors} />}
        {view === "recovery" && recovery === "invalid" && (
          <FormErrorSummary
            errors={[
              { id: "recovery-email", label: "Account email", message: "Enter an email address to request recovery." },
            ]}
          />
        )}
        <Field
          label={view === "recovery" ? "Account email" : "Email address"}
          error={
            view === "recovery" && recovery === "invalid"
              ? "Enter an email address to request recovery."
              : view === "sign-in" && signIn === "invalid" && !email.includes("@")
                ? "Enter the email address for the account."
                : undefined
          }
        >
          <Input
            id={view === "recovery" ? "recovery-email" : "account-email"}
            type="email"
            autoComplete="username"
            name="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        {view !== "recovery" && (
          <Field
            label="Password"
            error={view === "sign-in" && signIn === "invalid" ? "Email or password is incorrect." : undefined}
          >
            <Input
              id="account-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              name="password"
              spellCheck={false}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
        )}
        {view !== "recovery" && (
          <Button
            type="button"
            variant="ghost"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? "Hide password" : "Show password"}
          </Button>
        )}
        <Inline>
          {view === "recovery" ? (
            <Button
              loading={recovery === "pending"}
              loadingLabel="Requesting recovery"
              disabled={!email.trim()}
              onClick={submitRecovery}
            >
              Send recovery link
            </Button>
          ) : view === "expired" ? (
            <Button onClick={() => setSession("restored")}>Restore session</Button>
          ) : (
            <Button loading={signIn === "pending"} loadingLabel="Signing in" onClick={submitSignIn}>
              Sign in
            </Button>
          )}
          {view === "sign-in" && (
            <Button variant="outline" onClick={() => setView("recovery")}>
              Forgot password
            </Button>
          )}
          {view === "recovery" && (
            <Button variant="outline" onClick={() => setView("sign-in")}>
              Return to sign in
            </Button>
          )}
        </Inline>
        {view === "recovery" && recovery === "sent" && <Notice tone="success">Recovery instructions requested.</Notice>}
        {view === "sign-in" && signIn === "success" && <Notice tone="success">Example sign-in confirmed.</Notice>}
        {view === "expired" && session === "restored" && (
          <Notice tone="success">Session restored. Previous page context is available.</Notice>
        )}
        <Inline>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setView("expired");
              setSession("expired");
            }}
          >
            Preview expired session
          </Button>
        </Inline>
      </Stack>
    </PageFrame>
  );
}
export const AccountLifecycleInteractive: Story = {
  render: () => <AccountLifecycle />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Forgot password" }));
    await expect(c.getByRole("heading", { name: "Recover account", level: 1 })).toBeVisible();
    await userEvent.type(c.getByRole("textbox", { name: "Account email" }), "alex@example.com");
    await userEvent.click(c.getByRole("button", { name: "Send recovery link" }));
    await expect(c.getByRole("button", { name: "Requesting recovery" })).toHaveAttribute("aria-busy", "true");
    await expect(await c.findByText("Recovery instructions requested.", { exact: true })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Return to sign in" }));
    await expect(c.queryByText("Recovery instructions requested.", { exact: true })).not.toBeInTheDocument();
    await expect(c.queryByText("Example sign-in confirmed.", { exact: true })).not.toBeInTheDocument();
    const password = c.getByLabelText("Password");
    await expect(password).toHaveAttribute("autocomplete", "current-password");
    await userEvent.click(c.getByRole("button", { name: "Show password" }));
    await expect(password).toHaveAttribute("type", "text");
    await userEvent.type(password, "wrong-password");
    await userEvent.click(c.getByRole("button", { name: "Sign in" }));
    await expect(c.getByRole("button", { name: "Signing in" })).toHaveAttribute("aria-busy", "true");
    await expect(await c.findByText("Email or password is incorrect.", { exact: true })).toBeVisible();
    await expect(c.queryByText("Example sign-in confirmed.", { exact: true })).not.toBeInTheDocument();
    await userEvent.clear(password);
    await userEvent.type(password, "correct-password");
    await userEvent.click(c.getByRole("button", { name: "Sign in" }));
    await expect(await c.findByText("Example sign-in confirmed.", { exact: true })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Preview expired session" }));
    await expect(c.getByRole("heading", { name: "Session expired", level: 1 })).toBeVisible();
    await expect(c.queryByText("Example sign-in confirmed.", { exact: true })).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Restore session" }));
    await expect(c.getByText("Session restored. Previous page context is available.", { exact: true })).toBeVisible();
    await expect(c.queryByText("Example sign-in confirmed.", { exact: true })).not.toBeInTheDocument();
  },
};
export const AccountLifecycleVisualReview: Story = { render: () => <AccountLifecycle /> };

export const ProfessionalServicesInteractive: Story = {
  render: () => <ProfessionalServices />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Request engagement" }));
    await expect(c.getByText("Engagement status: Not requested")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Submit request" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Submit provider request" })).getByRole("button", {
        name: "Submit request",
      }),
    );
    await expect(c.getByText("Engagement status: Awaiting provider acceptance")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Schedule" }));
    await expect(c.getByText("Engagement status: Awaiting provider acceptance")).toBeVisible();
    await expect(c.getByText("No schedule is agreed. Provider acceptance is still required.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Acceptance" }));
    await userEvent.click(c.getByRole("button", { name: "Record provider acceptance" }));
    await expect(c.getByText("Engagement status: Provider accepted")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Schedule" }));
    await userEvent.selectOptions(
      c.getByRole("combobox", { name: "Agreed session" }),
      "December 15, 2026 · 1:00 PM Pacific",
    );
    await userEvent.click(c.getByRole("button", { name: "Agree schedule" }));
    await expect(c.getByText("Engagement status: Schedule agreed")).toBeVisible();
    await expect(c.getByText("Agreed slot: December 15, 2026 · 1:00 PM Pacific")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Delivery" }));
    await userEvent.click(c.getByRole("button", { name: "Record delivery" }));
    await expect(c.getByText("Engagement status: Services delivered")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Review" }));
    await userEvent.click(c.getByRole("button", { name: "Accept deliverables" }));
    await expect(c.getByText("Engagement status: Deliverables accepted")).toBeVisible();
    await expect(c.getByRole("cell", { name: "Accepted" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Settlement" }));
    await userEvent.click(c.getByRole("button", { name: "Record settlement" }));
    await expect(c.getByText("Engagement status: Settled")).toBeVisible();
    await expect(c.getByText("$2,400 illustrative provider earnings")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Provider view" }));
    await expect(c.getByText("$2,400 illustrative provider earnings")).toBeVisible();
    await expect(c.getByText("Engagement status: Settled")).toBeVisible();
  },
};
export const ProfessionalServicesVisualReview: Story = { render: () => <ProfessionalServices /> };

export const PlatformAdministrationInteractive: Story = {
  render: () => <PlatformAdministration />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const person = c.getByRole("combobox", { name: "Person" });
    await userEvent.click(person);
    await userEvent.type(person, "Alex");
    await userEvent.click(await c.findByRole("option", { name: /Alex Morgan/ }));
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Role" }), "Registrar");
    await userEvent.selectOptions(
      c.getByRole("combobox", { name: "Scoped organization or site" }),
      "Central learning center",
    );
    await userEvent.click(c.getByRole("button", { name: "Save role grant" }));
    await expect(c.getByText("Registrar granted to Alex Morgan for Central learning center.")).toBeVisible();
    await expect(c.getByRole("cell", { name: "Registrar" })).toBeVisible();
    const alex = c.getByRole("row", { name: /Alex Morgan/ });
    await expect(within(alex).getByText("Central learning center")).toBeVisible();
    await expect(within(alex).getByText("Active")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Grant actions" }));
    await userEvent.click(await c.findByRole("menuitem", { name: "Revoke access" }));
    await expect(c.getByText("Access revoked for Alex Morgan.")).toBeVisible();
    await expect(within(c.getByRole("row", { name: /Alex Morgan/ })).getByText("Revoked")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "2" }));
    await expect(c.getByRole("cell", { name: "Avery Chen" })).toBeVisible();
    await expect(c.queryByRole("cell", { name: "Alex Morgan" })).not.toBeInTheDocument();
  },
};
export const PlatformAdministrationVisualReview: Story = { render: () => <PlatformAdministration /> };

export const CampaignOperationsInteractive: Story = {
  render: () => <CampaignOperations />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Authorized audience" }), "Admitted applicants");
    await expect(c.getByText("Riley Chen · Consented")).toBeVisible();
    await expect(c.getByText("Sam Rivera · Suppressed · No consent")).toBeVisible();
    await expect(c.getByText("Jordan Ellis · Suppressed · Not admitted")).toBeVisible();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Send timezone" }), "America/New_York");
    await userEvent.selectOptions(
      c.getByRole("combobox", { name: "Sender identity" }),
      "North site <north@example.com>",
    );
    const message = c.getByRole("textbox", { name: "Message" });
    await userEvent.type(message, " Bring a notebook.");
    await expect(c.getByLabelText("Send date")).toHaveValue("2026-12-15");
    await expect(c.getByLabelText("Send time")).toHaveValue("09:00");
    await userEvent.click(c.getByRole("button", { name: "Schedule campaign" }));
    await expect(c.getByText("scheduled", { exact: true })).toBeVisible();
    await expect(
      c.getByText("Scheduled content: Join us for the December learning preview. Bring a notebook."),
    ).toBeVisible();
    await expect(
      within(c.getByRole("region", { name: "Frozen campaign" })).getByText("North site <north@example.com>"),
    ).toBeVisible();
    await expect(c.getByRole("combobox", { name: "Authorized audience" })).toBeDisabled();
    await expect(c.getByRole("button", { name: "Cancel scheduled campaign" })).toBeEnabled();
    await userEvent.click(c.getByRole("button", { name: "Record delivery results" }));
    await expect(c.getByRole("cell", { name: "Riley Chen" })).toBeVisible();
    await expect(c.getByRole("cell", { name: "Failed" })).toBeVisible();
    await expect(c.getByRole("cell", { name: "Delivered" })).toBeVisible();
    await expect(c.getByText("Alex Morgan · Failed")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Retry failed deliveries" }));
    await expect(c.queryByText("Alex Morgan · Failed")).not.toBeInTheDocument();
    await expect(c.getByText("Alex Morgan · Delivered")).toBeVisible();
    await expect(c.queryByRole("cell", { name: "Failed" })).not.toBeInTheDocument();
  },
};
export const CampaignOperationsVisualReview: Story = { render: () => <CampaignOperations /> };

export const OperationalReportingInteractive: Story = {
  render: () => <OperationalReporting />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Reporting scope" }), "Sponsor");
    await expect(c.getAllByText("58", { exact: true }).length).toBeGreaterThan(1);
    await expect(c.getAllByText("Harbor sponsor cohort", { exact: true }).length).toBeGreaterThan(1);
    await expect(
      c.getAllByText("Sponsor-funded participants with an active benefit in the selected period.", { exact: true })
        .length,
    ).toBeGreaterThan(1);
    await expect(c.getAllByText("Sponsor award ledger", { exact: true }).length).toBeGreaterThan(0);
    await expect(c.queryAllByText("310", { exact: true })).toHaveLength(0);
    await expect(c.queryAllByText("Digital skills", { exact: true })).toHaveLength(0);
    await expect(c.queryAllByText("72%", { exact: true })).toHaveLength(0);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Reporting scope" }), "Teacher");
    await expect(c.getAllByText("24", { exact: true }).length).toBeGreaterThan(1);
    await expect(c.getAllByText("Avery Chen section", { exact: true }).length).toBeGreaterThan(1);
    await expect(
      c.getAllByText("Distinct learners on the selected teacher's roster.", { exact: true }).length,
    ).toBeGreaterThan(1);
    await expect(c.getAllByText("Teacher attendance record", { exact: true }).length).toBeGreaterThan(0);
    await expect(c.queryAllByText("Harbor sponsor cohort", { exact: true })).toHaveLength(0);
    await expect(c.queryAllByText("Sponsor award ledger", { exact: true })).toHaveLength(0);
    await expect(c.queryAllByText("58", { exact: true })).toHaveLength(0);
    await userEvent.click(c.getByRole("button", { name: "October 2026" }));
    await expect(c.getAllByText("19", { exact: true }).length).toBeGreaterThan(1);
    await expect(c.queryAllByText("24", { exact: true })).toHaveLength(0);
    await expect(
      c.getAllByText("Section attendance record · 2026-10-01 to 2026-10-31", { exact: true }).length,
    ).toBeGreaterThan(0);
    await userEvent.click(c.getByRole("button", { name: "September 2026" }));
    await expect(
      c.getByText(
        "No observations for this evidence window. November 2026 and October 2026 are the only fictional periods.",
      ),
    ).toBeVisible();
    await expect(c.queryAllByText("19", { exact: true })).toHaveLength(0);
    await expect(c.queryByRole("cell", { name: "Avery Chen section" })).not.toBeInTheDocument();
  },
};
export const OperationalReportingVisualReview: Story = { render: () => <OperationalReporting /> };
