import { useEffect, useRef, useState } from "react";
import {
  AccountAccessPage,
  Button,
  Field,
  FormErrorSummary,
  Inline,
  Input,
  PageFrame,
  PageHeader,
  Stack,
  Notice,
} from "../../index";

export function AccountLifecycle() {
  const [view, setView] = useState<"sign-in" | "recovery" | "expired">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recovery, setRecovery] = useState<"idle" | "pending" | "sent" | "invalid">("idle");
  const [signIn, setSignIn] = useState<"idle" | "pending" | "success" | "invalid">("idle");
  const [session, setSession] = useState<"active" | "expired" | "restored">("active");
  const timer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );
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
  function previewExpired() {
    setView("expired");
    setSession("expired");
  }
  if (view === "sign-in") {
    return (
      <AccountAccessPage
        method="password"
        subtitle="Simulation only. No authentication provider or network connection is used."
        email={email}
        credential={password}
        onEmailChange={setEmail}
        onCredentialChange={setPassword}
        onSubmit={submitSignIn}
        pending={signIn === "pending"}
        emailError={
          signIn === "invalid" && !email.includes("@") ? "Enter the email address for the account." : undefined
        }
        credentialError={signIn === "invalid" ? "Email or password is incorrect." : undefined}
        feedback={signIn === "success" ? <Notice tone="success">Example sign-in confirmed.</Notice> : undefined}
        secondaryActions={
          <>
            <Button variant="outline" onClick={() => setView("recovery")}>
              Forgot password
            </Button>
            <Button variant="ghost" size="sm" onClick={previewExpired}>
              Preview expired session
            </Button>
          </>
        }
      />
    );
  }
  return (
    <PageFrame width="reading" aria-labelledby="account-title">
      <PageHeader
        titleId="account-title"
        title={view === "recovery" ? "Recover account" : "Session expired"}
        eyebrow="Account access"
        subtitle="Simulation only. No authentication provider or network connection is used."
      />
      <Stack gap="relaxed">
        {view === "expired" ? (
          <>
            <Notice tone="attention">Your session expired. Saved page context can be restored after sign-in.</Notice>
            <Button onClick={() => setSession("restored")}>Restore session</Button>
            {session === "restored" && (
              <Notice tone="success">Session restored. Previous page context is available.</Notice>
            )}
          </>
        ) : (
          <>
            <Notice>Enter an account email address. Never disclose whether an account exists.</Notice>
            {recovery === "invalid" && (
              <FormErrorSummary
                errors={[
                  {
                    id: "recovery-email",
                    label: "Account email",
                    message: "Enter an email address to request recovery.",
                  },
                ]}
              />
            )}
            <Field
              label="Account email"
              error={recovery === "invalid" ? "Enter an email address to request recovery." : undefined}
            >
              <Input
                id="recovery-email"
                type="email"
                autoComplete="username"
                name="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Inline>
              <Button
                loading={recovery === "pending"}
                loadingLabel="Requesting recovery"
                disabled={!email.trim()}
                onClick={submitRecovery}
              >
                Send recovery link
              </Button>
              <Button variant="outline" onClick={() => setView("sign-in")}>
                Return to sign in
              </Button>
            </Inline>
            {recovery === "sent" && <Notice tone="success">Recovery instructions requested.</Notice>}
          </>
        )}
      </Stack>
    </PageFrame>
  );
}
