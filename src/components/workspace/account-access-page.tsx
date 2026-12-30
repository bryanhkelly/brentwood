import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { CheckboxField } from "./checkbox-field";
import { Field, type FieldRequirement } from "../ui/field";
import { FormErrorSummary } from "../ui/form-error-summary";
import { Input } from "../ui/input";
import { Inline, Grid, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { PageFrame, PageHeader } from "./page-frame";
import { Notice } from "./notice";
import { SiteFoundingFields, type SiteFoundingDraft } from "./site-founding-fields";

export type { SiteFoundingDraft } from "./site-founding-fields";

/**
 * - `password`, `access-code`: email and a secret.
 * - `access-link`: email only; the host sends a link.
 * - `email-code`, `password-reset`, `site-registration`: a request step (email, plus site and name for
 *   site registration), then, once the host supplies `oneTimeCode`, a confirmation step with the emailed
 *   code (and, for reset and site registration, a new password).
 * - `registration`: names, email and adult acknowledgement for a personal account.
 * - `invitation`: email, invitation code and the new password the invited person chooses and confirms.
 * - `verification`: completes an access link.
 * - `age-check`: the birth date alone, asked before anything else and without saying which age matters.
 * - `guardian-request`: a child's first name and a parent's or guardian's email, and nothing else.
 */
export type AccountAccessMethod =
  | "access-link"
  | "access-code"
  | "password"
  | "email-code"
  | "password-reset"
  | "registration"
  | "site-registration"
  | "verification"
  | "invitation"
  | "age-check"
  | "guardian-request";

export type AccountAccessPageProps = {
  title?: string;
  subtitle?: string;
  method: AccountAccessMethod;
  /** Optional root identifier for the host application skip/focus destination. */
  frameId?: string;
  invitation?: {
    code: string;
    onCodeChange: (code: string) => void;
    error?: string;
  };
  /** Names for personal or site registration. The adult acknowledgement applies to personal registration only. */
  registration?: {
    firstName: string;
    lastName: string;
    adultConfirmed?: boolean;
    onFirstNameChange: (value: string) => void;
    onLastNameChange: (value: string) => void;
    onAdultConfirmedChange?: (value: boolean) => void;
    firstNameError?: string;
    lastNameError?: string;
    /** Asked of a teenager on the request step of `site-registration`: who approves what they join. */
    guardianEmail?: { value: string; onChange: (value: string) => void; error?: string };
  };
  /** The date asked for by `age-check`, as `YYYY-MM-DD`. */
  birthDate?: { value: string; onChange: (value: string) => void; error?: string };
  /** Whether `password` also takes the username a parent chose for a child. */
  acceptsUsername?: boolean;
  /** The new site's details on the request step of `site-registration`. */
  site?: {
    draft: SiteFoundingDraft;
    onChange: (draft: SiteFoundingDraft) => void;
    siteNameError?: string;
    organizationNameError?: string;
  };
  /** Supplying this moves `email-code`, `password-reset` and `site-registration` to their confirmation step. */
  oneTimeCode?: {
    value: string;
    onChange: (value: string) => void;
    error?: string;
  };
  /**
   * The password being chosen, entered twice: on `invitation`, and on the confirmation step of
   * `password-reset` and `site-registration`.
   */
  newPassword?: {
    value: string;
    confirmation: string;
    onChange: (value: string) => void;
    onConfirmationChange: (value: string) => void;
    /** Rules shown beneath the password, each turning green once the host reports it met. */
    requirements?: readonly FieldRequirement[];
    /** The same beneath the confirmation, such as the two entries matching. */
    confirmationRequirements?: readonly FieldRequirement[];
    error?: string;
    confirmationError?: string;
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
  /** Other ways to complete this step, shown beneath the submit action (for example "Forgot password?"). */
  alternatives?: readonly { label: string; onSelect: () => void }[];
  secondaryActions?: ReactNode;
  /** Separate journeys, each with a short prompt (for example "New to Becomuna?" → "Create a site"). */
  entryPoints?: readonly { id: string; prompt: string; label: string; href: string }[];
  /** Privacy, terms and help links at the foot of the page. */
  footerLinks?: readonly { label: string; href: string }[];
};

/** Caller-controlled account entry. The application owns identity, eligibility and authentication outcomes. */
export function AccountAccessPage({
  title = "Sign in",
  subtitle,
  method,
  frameId,
  invitation,
  registration,
  birthDate,
  acceptsUsername = false,
  site,
  oneTimeCode,
  newPassword,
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
  alternatives,
  secondaryActions,
  entryPoints,
  footerLinks,
}: AccountAccessPageProps) {
  const id = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const acceptingInvitation = method === "invitation";
  const hasCredential = method === "access-code" || method === "password";
  const registering = method === "registration";
  const foundingSite = method === "site-registration";
  const verifying = method === "verification";
  const checkingAge = method === "age-check";
  const askingGuardian = method === "guardian-request";
  const usernameAllowed = acceptsUsername && method === "password";
  const emailLabel = askingGuardian
    ? "Parent or guardian's email"
    : usernameAllowed
      ? "Email or username"
      : "Email address";
  const confirming = Boolean(oneTimeCode) && (method === "email-code" || method === "password-reset" || foundingSite);
  const choosingPassword =
    Boolean(newPassword) && (acceptingInvitation || (confirming && (method === "password-reset" || foundingSite)));
  const showNames = Boolean(registration) && (registering || (foundingSite && !confirming));
  const showGuardianEmail = showNames && Boolean(registration?.guardianEmail);
  const showSite = Boolean(site) && foundingSite && !confirming;
  const blocked =
    pending ||
    (registering && !registration?.adultConfirmed) ||
    (verifying && !verificationAvailable) ||
    (acceptingInvitation && !invitation?.code.trim());
  const action = verifying
    ? "Sign in securely"
    : registering || checkingAge
      ? "Continue"
      : acceptingInvitation
        ? "Accept access invitation"
        : hasCredential
          ? "Sign in"
          : method === "access-link"
            ? "Email me an access link"
            : askingGuardian
              ? "Ask my parent"
              : !confirming
                ? "Email me a code"
                : method === "password-reset"
                  ? "Reset password"
                  : foundingSite
                    ? "Create site"
                    : "Sign in";
  const busy = confirming
    ? method === "password-reset"
      ? "Resetting password"
      : foundingSite
        ? "Creating site"
        : "Signing in"
    : acceptingInvitation
      ? "Accepting invitation"
      : hasCredential
        ? "Signing in"
        : "Working…";
  const credentialLabel = method === "password" ? "Password" : "Access code";
  const firstPassword = foundingSite || acceptingInvitation;
  const passwordLabel = firstPassword ? "Choose a password" : "New password";
  const confirmationLabel = firstPassword ? "Confirm password" : "Confirm new password";
  const errors = [
    ...(showSite && site?.siteNameError
      ? [{ id: id + "-site-name", label: "Site name", message: site.siteNameError }]
      : []),
    ...(showSite && site?.organizationNameError
      ? [{ id: id + "-organization-name", label: "Organization name", message: site.organizationNameError }]
      : []),
    ...(checkingAge && birthDate?.error
      ? [{ id: id + "-birth-date", label: "Birth date", message: birthDate.error }]
      : []),
    ...((showNames || askingGuardian) && registration?.firstNameError
      ? [{ id: id + "-first-name", label: "First name", message: registration.firstNameError }]
      : []),
    ...(showNames && registration?.lastNameError
      ? [{ id: id + "-last-name", label: "Last name", message: registration.lastNameError }]
      : []),
    ...(!verifying && !checkingAge && emailError
      ? [{ id: id + "-email", label: emailLabel, message: emailError }]
      : []),
    ...(showGuardianEmail && registration?.guardianEmail?.error
      ? [
          {
            id: id + "-guardian-email",
            label: "Parent or guardian's email",
            message: registration.guardianEmail.error,
          },
        ]
      : []),
    ...(acceptingInvitation && invitation?.error
      ? [{ id: id + "-invitation", label: "Invitation code", message: invitation.error }]
      : []),
    ...(hasCredential && credentialError
      ? [{ id: id + "-credential", label: credentialLabel, message: credentialError }]
      : []),
    ...(confirming && oneTimeCode?.error
      ? [{ id: id + "-one-time-code", label: "One-time code", message: oneTimeCode.error }]
      : []),
    ...(choosingPassword && newPassword?.error
      ? [{ id: id + "-new-password", label: passwordLabel, message: newPassword.error }]
      : []),
    ...(choosingPassword && newPassword?.confirmationError
      ? [{ id: id + "-confirmation", label: confirmationLabel, message: newPassword.confirmationError }]
      : []),
  ];
  const errorKey = errors.map((error) => error.id + error.message).join("|");
  useEffect(() => {
    if (errorKey) summaryRef.current?.focus();
  }, [errorKey]);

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
              {showSite && site && (
                <SiteFoundingFields
                  idPrefix={id}
                  draft={site.draft}
                  onChange={site.onChange}
                  disabled={pending}
                  siteNameError={site.siteNameError}
                  organizationNameError={site.organizationNameError}
                />
              )}
              {showNames && registration && (
                <Grid columns={2}>
                  <Field label="First name" required error={registration.firstNameError}>
                    <Input
                      id={id + "-first-name"}
                      name="given-name"
                      autoComplete="given-name"
                      maxLength={80}
                      disabled={pending}
                      value={registration.firstName}
                      onChange={(event) => registration.onFirstNameChange(event.target.value)}
                    />
                  </Field>
                  <Field label="Last name" required error={registration.lastNameError}>
                    <Input
                      id={id + "-last-name"}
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
              {checkingAge && birthDate && (
                <Field label="Birth date" required error={birthDate.error}>
                  <Input
                    id={id + "-birth-date"}
                    type="date"
                    name="bday"
                    autoComplete="bday"
                    disabled={pending}
                    value={birthDate.value}
                    onChange={(event) => birthDate.onChange(event.target.value)}
                  />
                </Field>
              )}
              {askingGuardian && registration && (
                <Field label="First name" required error={registration.firstNameError}>
                  <Input
                    id={id + "-first-name"}
                    name="given-name"
                    autoComplete="given-name"
                    maxLength={80}
                    disabled={pending}
                    value={registration.firstName}
                    onChange={(event) => registration.onFirstNameChange(event.target.value)}
                  />
                </Field>
              )}
              {checkingAge ? null : verifying ? (
                verificationAvailable ? (
                  <Notice>Use the button to complete your sign-in.</Notice>
                ) : (
                  <Notice tone="attention">The access link is missing or unavailable. Request a new link.</Notice>
                )
              ) : (
                <Field label={emailLabel} error={emailError}>
                  <Input
                    id={id + "-email"}
                    type={usernameAllowed ? "text" : "email"}
                    name={usernameAllowed ? "username" : askingGuardian ? "guardian-email" : "email"}
                    autoComplete={usernameAllowed ? "username" : askingGuardian ? "off" : "email"}
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={254}
                    value={email}
                    disabled={pending}
                    onChange={(event) => onEmailChange(event.target.value)}
                  />
                </Field>
              )}
              {showGuardianEmail && registration?.guardianEmail && (
                <Field
                  label="Parent or guardian's email"
                  description="They approve each program before you join it."
                  required
                  error={registration.guardianEmail.error}
                >
                  <Input
                    id={id + "-guardian-email"}
                    type="email"
                    name="guardian-email"
                    autoComplete="off"
                    maxLength={254}
                    disabled={pending}
                    value={registration.guardianEmail.value}
                    onChange={(event) => registration.guardianEmail?.onChange(event.target.value)}
                  />
                </Field>
              )}
              {registering && registration && (
                <>
                  <CheckboxField
                    required
                    disabled={pending}
                    checked={Boolean(registration.adultConfirmed)}
                    onChange={(event) => registration.onAdultConfirmedChange?.(event.target.checked)}
                    label="I am at least 18 years old."
                    description="A school or guardian sets up accounts for students under 18."
                  />
                  <Notice>You can join a school or program after you create your account.</Notice>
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
              {confirming && oneTimeCode && (
                <Field label="One-time code" error={oneTimeCode.error} required>
                  <Input
                    id={id + "-one-time-code"}
                    name="one-time-code"
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    spellCheck={false}
                    maxLength={8}
                    disabled={pending}
                    value={oneTimeCode.value}
                    onChange={(event) => oneTimeCode.onChange(event.target.value)}
                  />
                </Field>
              )}
              {(hasCredential || choosingPassword) && (
                <>
                  {hasCredential ? (
                    <Field label={credentialLabel} error={credentialError}>
                      <Input
                        id={id + "-credential"}
                        type={visible ? "text" : "password"}
                        name={method === "password" ? "password" : "code"}
                        autoComplete="current-password"
                        spellCheck={false}
                        disabled={pending}
                        value={credential}
                        onChange={(event) => onCredentialChange?.(event.target.value)}
                      />
                    </Field>
                  ) : (
                    newPassword && (
                      <>
                        <Field
                          label={passwordLabel}
                          required
                          requirements={newPassword.requirements}
                          error={newPassword.error}
                        >
                          <Input
                            id={id + "-new-password"}
                            type={visible ? "text" : "password"}
                            name="new-password"
                            autoComplete="new-password"
                            spellCheck={false}
                            disabled={pending}
                            value={newPassword.value}
                            onChange={(event) => newPassword.onChange(event.target.value)}
                          />
                        </Field>
                        <Field
                          label={confirmationLabel}
                          required
                          requirements={newPassword.confirmationRequirements}
                          error={newPassword.confirmationError}
                        >
                          <Input
                            id={id + "-confirmation"}
                            type={visible ? "text" : "password"}
                            name="confirm-password"
                            autoComplete="new-password"
                            spellCheck={false}
                            disabled={pending}
                            value={newPassword.confirmation}
                            onChange={(event) => newPassword.onConfirmationChange(event.target.value)}
                          />
                        </Field>
                      </>
                    )
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={pending}
                    aria-pressed={visible}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? "Hide" : "Show"} {hasCredential ? credentialLabel.toLowerCase() : "passwords"}
                  </Button>
                </>
              )}
              <Button
                type="submit"
                className="w-full"
                disabled={blocked}
                loading={pending}
                loadingLabel={pendingLabel ?? busy}
              >
                {submitLabel ?? action}
              </Button>
              {alternatives && alternatives.length > 0 && (
                <Inline>
                  {alternatives.map((alternative) => (
                    <Button
                      key={alternative.label}
                      type="button"
                      variant="ghost"
                      disabled={pending}
                      onClick={alternative.onSelect}
                    >
                      {alternative.label}
                    </Button>
                  ))}
                </Inline>
              )}
            </Stack>
          </form>
          {feedback}
          {secondaryActions && <Stack gap="compact">{secondaryActions}</Stack>}
        </Stack>
      </Surface>
      {entryPoints && entryPoints.length > 0 && (
        <Stack gap="compact">
          {entryPoints.map((entry) => (
            <Typography key={entry.id} as="p">
              {entry.prompt}{" "}
              <Link variant="inline" href={entry.href}>
                {entry.label}
              </Link>
            </Typography>
          ))}
        </Stack>
      )}
      {footerLinks && footerLinks.length > 0 && (
        <nav aria-label="Account help">
          <Inline>
            {footerLinks.map((link) => (
              <Link key={link.href} variant="standalone" href={link.href}>
                {link.label}
              </Link>
            ))}
          </Inline>
        </nav>
      )}
    </PageFrame>
  );
}
