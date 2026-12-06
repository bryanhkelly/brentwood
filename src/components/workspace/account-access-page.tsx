import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { FormErrorSummary } from "../ui/form-error-summary";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { PageFrame, PageHeader } from "./page-frame";
import { Panel } from "./workspace-panel";

export type AccountAccessPageProps = {
  title?: string;
  subtitle?: string;
  method: "access-link" | "access-code" | "password";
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
  const hasCredential = method !== "access-link";
  const credentialLabel = method === "access-code" ? "Access code" : "Password";
  const errors = [
    ...(emailError ? [{ id: id + "-email", label: "Email address", message: emailError }] : []),
    ...(hasCredential && credentialError
      ? [{ id: id + "-credential", label: credentialLabel, message: credentialError }]
      : []),
  ];
  useEffect(() => {
    if (emailError || (hasCredential && credentialError)) summaryRef.current?.focus();
  }, [emailError, credentialError, hasCredential]);

  return (
    <PageFrame width="reading" aria-labelledby={id + "-title"}>
      <PageHeader titleId={id + "-title"} title={title} eyebrow="Account access" subtitle={subtitle} />
      <Panel title="Account access">
        <Stack gap="relaxed">
          {errors.length > 0 && <FormErrorSummary ref={summaryRef} errors={errors} />}
          <form
            noValidate
            aria-busy={pending}
            onSubmit={(event) => {
              event.preventDefault();
              if (!pending) onSubmit();
            }}
          >
            <Stack gap="standard">
              <Field label="Email address" error={emailError}>
                <Input
                  id={id + "-email"}
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  disabled={pending}
                  onChange={(event) => onEmailChange(event.target.value)}
                />
              </Field>
              {hasCredential && (
                <>
                  <Field label={credentialLabel} error={credentialError}>
                    <Input
                      id={id + "-credential"}
                      type={visible ? "text" : "password"}
                      name={method === "access-code" ? "code" : "password"}
                      autoComplete="current-password"
                      spellCheck={false}
                      disabled={pending}
                      value={credential}
                      onChange={(event) => onCredentialChange?.(event.target.value)}
                    />
                  </Field>
                  <Button type="button" variant="ghost" aria-pressed={visible} onClick={() => setVisible(!visible)}>
                    {visible ? "Hide" : "Show"} {credentialLabel.toLowerCase()}
                  </Button>
                </>
              )}
              <Button
                type="submit"
                loading={pending}
                loadingLabel={pendingLabel ?? (hasCredential ? "Signing in" : "Sending access link")}
              >
                {submitLabel ?? (hasCredential ? "Sign in" : "Email me an access link")}
              </Button>
            </Stack>
          </form>
          {feedback}
          {secondaryActions && <Stack gap="compact">{secondaryActions}</Stack>}
        </Stack>
      </Panel>
    </PageFrame>
  );
}
