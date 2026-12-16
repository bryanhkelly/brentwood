import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { CheckboxField } from "./checkbox-field";
import { Field } from "../ui/field";
import { FormErrorSummary } from "../ui/form-error-summary";
import { Input } from "../ui/input";
import { Grid, Stack, Surface } from "../ui/layout";
import { PageFrame, PageHeader } from "./page-frame";
import { Notice } from "./notice";

export type AccountAccessPageProps = {
  title?: string;
  subtitle?: string;
  method: "access-link" | "access-code" | "password" | "registration" | "verification" | "invitation";
  /** Optional root identifier for the host application skip/focus destination. */
  frameId?: string;
  invitation?: {
    code: string;
    onCodeChange: (code: string) => void;
    error?: string;
  };
  registration?: {
    firstName: string;
    lastName: string;
    adultConfirmed: boolean;
    onFirstNameChange: (value: string) => void;
    onLastNameChange: (value: string) => void;
    onAdultConfirmedChange: (value: boolean) => void;
  };
  verificationAvailable?: boolean;
  email: string;
  credential?: string;
  onEmailChange: (email: string) => void;
  onCredentialChange?: (credential: string) => void;
  onSubmit: () => void;
  pending?: boolean;
  emailError?: string;
  credentialError?: string;
  submitLabel?: string;
  pendingLabel?: string;
  feedback?: ReactNode;
  secondaryActions?: ReactNode;
};

/** Caller-controlled account entry. The application owns identity, eligibility and authentication outcomes. */
export function AccountAccessPage({
  title = "Sign in",
  subtitle,
  method,
  frameId,
  invitation,
  registration,
  verificationAvailable = false,
  email,
  credential = "",
  onEmailChange,
  onCredentialChange,
  onSubmit,
  pending = false,
  emailError,
  credentialError,
  submitLabel,
  pendingLabel,
  feedback,
  secondaryActions,
}: AccountAccessPageProps) {
  const id = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const acceptingInvitation = method === "invitation";
  const hasCredential = method === "access-code" || method === "password" || acceptingInvitation;
  const registering = method === "registration";
  const verifying = method === "verification";
  const blocked =
    pending ||
    (registering && !registration?.adultConfirmed) ||
    (verifying && !verificationAvailable) ||
    (acceptingInvitation && !invitation?.code.trim());
  const action = verifying
    ? "Sign in securely"
    : registering
      ? "Continue"
      : acceptingInvitation
        ? "Accept access invitation"
        : hasCredential
          ? "Sign in"
          : "Email me an access link";
  const credentialLabel = method === "password" ? "Password" : "Access code";
  const errors = [
    ...(!verifying && emailError ? [{ id: id + "-email", label: "Email address", message: emailError }] : []),
    ...(acceptingInvitation && invitation?.error
      ? [{ id: id + "-invitation", label: "Invitation code", message: invitation.error }]
      : []),
    ...(hasCredential && credentialError
      ? [{ id: id + "-credential", label: credentialLabel, message: credentialError }]
      : []),
  ];
  useEffect(() => {
    if ((!verifying && emailError) || (hasCredential && credentialError) || (acceptingInvitation && invitation?.error))
      summaryRef.current?.focus();
  }, [emailError, credentialError, invitation?.error, hasCredential, verifying, acceptingInvitation]);

  return (
    <PageFrame id={frameId} width="reading" aria-labelledby={id + "-title"}>
      <PageHeader titleId={id + "-title"} title={title} subtitle={subtitle} />
      <Surface tone="panel" padding="relaxed" role="region" aria-label="Account access">
        <Stack gap="relaxed">
          {errors.length > 0 && <FormErrorSummary ref={summaryRef} errors={errors} />}
          <form
            noValidate
            aria-busy={pending}
            onSubmit={(event) => {
              event.preventDefault();
              if (!blocked) onSubmit();
            }}
          >
            <Stack gap="standard">
              {registering && registration && (
                <Grid columns={2}>
                  <Field label="First name" required>
                    <Input
                      name="given-name"
                      autoComplete="given-name"
                      maxLength={80}
                      disabled={pending}
                      value={registration.firstName}
                      onChange={(event) => registration.onFirstNameChange(event.target.value)}
                    />
                  </Field>
                  <Field label="Last name" required>
                    <Input
                      name="family-name"
                      autoComplete="family-name"
                      maxLength={80}
                      disabled={pending}
                      value={registration.lastName}
                      onChange={(event) => registration.onLastNameChange(event.target.value)}
                    />
                  </Field>
                </Grid>
              )}
              {verifying ? (
                verificationAvailable ? (
                  <Notice>Use the button to complete your sign-in.</Notice>
                ) : (
                  <Notice tone="attention">The access link is missing or unavailable. Request a new link.</Notice>
                )
              ) : (
                <Field label="Email address" error={emailError}>
                  <Input
                    id={id + "-email"}
                    type="email"
                    name="email"
                    autoComplete="email"
                    maxLength={254}
                    value={email}
                    disabled={pending}
                    onChange={(event) => onEmailChange(event.target.value)}
                  />
                </Field>
              )}
              {registering && registration && (
                <>
                  <CheckboxField
                    required
                    disabled={pending}
                    checked={registration.adultConfirmed}
                    onChange={(event) => registration.onAdultConfirmedChange(event.target.checked)}
                    label="I am at least 18 years old."
                    description="Student accounts for minors are set up through an authorized school or guardian."
                  />
                  <Notice>Creating a personal account does not enroll you in a school or program.</Notice>
                </>
              )}
              {acceptingInvitation && invitation && (
                <Field label="Invitation code" error={invitation.error} required>
                  <Input
                    id={id + "-invitation"}
                    name="invitation-code"
                    autoComplete="one-time-code"
                    spellCheck={false}
                    disabled={pending}
                    value={invitation.code}
                    onChange={(event) => invitation.onCodeChange(event.target.value)}
                  />
                </Field>
              )}
              {hasCredential && (
                <>
                  <Field label={credentialLabel} error={credentialError}>
                    <Input
                      id={id + "-credential"}
                      type={visible ? "text" : "password"}
                      name={method === "password" ? "password" : "code"}
                      autoComplete={acceptingInvitation ? "new-password" : "current-password"}
                      spellCheck={false}
                      disabled={pending}
                      value={credential}
                      onChange={(event) => onCredentialChange?.(event.target.value)}
                    />
                  </Field>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={pending}
                    aria-pressed={visible}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? "Hide" : "Show"} {credentialLabel.toLowerCase()}
                  </Button>
                </>
              )}
              <Button
                type="submit"
                disabled={blocked}
                loading={pending}
                loadingLabel={
                  pendingLabel ??
                  (acceptingInvitation ? "Accepting invitation" : hasCredential ? "Signing in" : "Working…")
                }
              >
                {submitLabel ?? action}
              </Button>
            </Stack>
          </form>
          {feedback}
          {secondaryActions && <Stack gap="compact">{secondaryActions}</Stack>}
        </Stack>
      </Surface>
    </PageFrame>
  );
}
