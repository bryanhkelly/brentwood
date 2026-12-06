import { useEffect, useRef, useState } from "react";
import { Button, Field, FormErrorSummary, Inline, Input, PageFrame, PageHeader, Stack, Notice } from "../../index";

export function AccountLifecycle() {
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
        subtitle="Simulation only. Use fictional credentials; no authentication provider or network connection is used."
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
