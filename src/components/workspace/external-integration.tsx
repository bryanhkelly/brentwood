import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { Notice } from "./notice";
import { EntityCard } from "./record-layout";
import { useScopedBrentwood } from "../ui/core-context";
import { integrationStrings, statusStrings, commonStrings } from "../ui/pattern-strings";

const scopedStrings = { integration: integrationStrings, status: statusStrings, common: commonStrings };

export type ExternalProvider = { id: string; label: string; icon?: ReactNode };
export type ExternalLinkState =
  | { kind: "idle" | "checking" }
  | { kind: "identified"; provider: ExternalProvider; title?: string; detail?: string }
  | { kind: "unrecognized" | "failed"; message: string };
/** Only HTTPS absolute destinations without embedded credentials are presented as links.
 * This is a presentation safeguard, not authorization, allowlisting or provider validation. */
function safeExternalUrl(value: string | undefined) {
  if (!value) return undefined;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}
/** Owner identifies and validates a submitted URL. No requests are made by this field. */
export function ExternalLinkField({
  value,
  onChange,
  state,
  onInspect,
  disabled = false,
  error,
  label: labelProp,
}: {
  value: string;
  onChange: (value: string) => void;
  state: ExternalLinkState;
  onInspect: () => void;
  disabled?: boolean;
  error?: string;
  label?: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const label = labelProp ?? strings.integration.sessionUrl;
  const pending = state.kind === "checking";
  return (
    <Stack>
      <Field label={label} error={error} description={strings.integration.sessionUrlHint}>
        <Input
          type="url"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          autoComplete="off"
        />
      </Field>
      <Button
        variant="outline"
        className="self-start"
        disabled={disabled || pending || !safeExternalUrl(value)}
        loading={pending}
        loadingLabel={strings.integration.checking}
        onClick={onInspect}
      >
        {strings.integration.checkLink}
      </Button>
      <div role="status" aria-atomic="true">
        {state.kind === "identified" && (
          <Surface tone="subtle" padding="standard">
            <Stack gap="compact">
              <Inline>
                {state.provider.icon}
                <Typography as="p" variant="subheading">
                  {state.provider.label}
                </Typography>
                <StatusBadge tone="info">{strings.integration.providerIdentified}</StatusBadge>
              </Inline>
              {state.title && <Typography as="p">{state.title}</Typography>}
              {state.detail && (
                <Typography as="p" variant="caption" tone="muted">
                  {state.detail}
                </Typography>
              )}
            </Stack>
          </Surface>
        )}
      </div>
      {(state.kind === "unrecognized" || state.kind === "failed") && (
        <Notice tone={state.kind === "failed" ? "danger" : "attention"}>{state.message}</Notice>
      )}
    </Stack>
  );
}
export type IntegrationConnectionState =
  | { kind: "not-connected" | "connecting" | "connected" | "disconnecting" }
  | { kind: "expired" | "failed" | "unavailable"; detail: string };
const connectionLabels: Record<IntegrationConnectionState["kind"], { tone: StatusTone }> = {
  "not-connected": { tone: "neutral" },
  connecting: { tone: "info" },
  connected: { tone: "success" },
  disconnecting: { tone: "info" },
  expired: { tone: "attention" },
  failed: { tone: "danger" },
  unavailable: { tone: "attention" },
};
/** Explicit provider state and authorized commands; no OAuth or credential management. */
export function IntegrationConnectionCard({
  provider,
  state,
  accountLabel,
  onConnect,
  onDisconnect,
  onRecover,
  disabled = false,
}: {
  provider: ExternalProvider;
  state: IntegrationConnectionState;
  accountLabel?: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onRecover?: () => void;
  disabled?: boolean;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const presentation = { ...connectionLabels[state.kind], label: strings.status.connection[state.kind] };
  return (
    <EntityCard
      size="md"
      title={provider.label}
      leading={provider.icon}
      status={<StatusBadge tone={presentation.tone}>{presentation.label}</StatusBadge>}
      facts={accountLabel ? [{ label: strings.integration.connectedAccount, value: accountLabel }] : undefined}
      actions={
        <>
          {state.kind === "not-connected" && onConnect && (
            <Button disabled={disabled} onClick={onConnect}>
              {strings.integration.connect}
            </Button>
          )}
          {state.kind === "connected" && onDisconnect && (
            <Button variant="outline" disabled={disabled} onClick={onDisconnect}>
              {strings.integration.disconnect}
            </Button>
          )}
          {(state.kind === "expired" || state.kind === "failed" || state.kind === "unavailable") && onRecover && (
            <Button variant="outline" disabled={disabled} onClick={onRecover}>
              {strings.integration.reviewConnection}
            </Button>
          )}
        </>
      }
    >
      <span role="status" aria-atomic="true" className="sr-only">
        {provider.label}: {presentation.label}
        {"detail" in state ? ": " + state.detail : ""}
      </span>
      {"detail" in state && <Typography as="p">{state.detail}</Typography>}
    </EntityCard>
  );
}
export type ExternalSessionState =
  | { kind: "scheduled" | "ready" | "ended" }
  | { kind: "unavailable"; detail: string }
  | { kind: "failed"; detail: string };
const sessionLabels: Record<ExternalSessionState["kind"], { tone: StatusTone }> = {
  scheduled: { tone: "neutral" },
  ready: { tone: "info" },
  ended: { tone: "neutral" },
  unavailable: { tone: "attention" },
  failed: { tone: "danger" },
};
/** Owner provides confirmed metadata and an authorized destination only when available. */
export function ExternalSessionCard({
  title,
  provider,
  state,
  timeLabel,
  description,
  joinHref,
  onOpenEmbedded,
  embedAllowed = false,
  externalAllowed = false,
  onRetry,
  disabled = false,
}: {
  title: string;
  provider: ExternalProvider;
  state: ExternalSessionState;
  timeLabel?: string;
  description?: string;
  joinHref?: string;
  onOpenEmbedded?: () => void;
  embedAllowed?: boolean;
  externalAllowed?: boolean;
  onRetry?: () => void;
  disabled?: boolean;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const status = { ...sessionLabels[state.kind], label: strings.status.session[state.kind] },
    href = safeExternalUrl(joinHref);
  return (
    <EntityCard
      size="md"
      title={title}
      leading={provider.icon}
      subtitle={provider.label}
      status={<StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
      meta={timeLabel}
      actions={
        <>
          {state.kind === "ready" && externalAllowed && href && !disabled && (
            <Button asChild variant="outline">
              <a href={href} target="_blank" rel="noopener noreferrer">
                {strings.integration.openInNewTab}
              </a>
            </Button>
          )}
          {state.kind === "ready" && embedAllowed && onOpenEmbedded && (
            <Button disabled={disabled} onClick={onOpenEmbedded}>
              {strings.integration.openInWorkspace}
            </Button>
          )}
          {state.kind === "failed" && onRetry && (
            <Button variant="outline" disabled={disabled} onClick={onRetry}>
              {strings.common.retry}
            </Button>
          )}
        </>
      }
    >
      {description && <Typography as="p">{description}</Typography>}
      {state.kind === "failed" ? (
        <QueryState state={{ kind: "error", message: state.detail }} onRetry={onRetry} />
      ) : state.kind === "unavailable" ? (
        <QueryState state={{ kind: "unavailable", message: state.detail }} />
      ) : null}
    </EntityCard>
  );
}
export type EmbeddedExperienceState =
  | { kind: "idle" | "loading" | "ready" }
  | { kind: "blocked"; message: string }
  | { kind: "failed"; message: string }
  | { kind: "unavailable"; message: string };
/** Hosts a caller-supplied authorized renderer. Never creates an iframe from pasted links,
 * relaxes sandbox policies, or treats a loaded frame as participation. */
export function EmbeddedExperience({
  title,
  state,
  children,
  onActivate,
  onRetry,
  externalHref,
  externalAllowed = false,
}: {
  title: string;
  state: EmbeddedExperienceState;
  children?: ReactNode;
  onActivate?: () => void;
  onRetry?: () => void;
  externalHref?: string;
  externalAllowed?: boolean;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const href = externalAllowed ? safeExternalUrl(externalHref) : undefined;
  return (
    <section aria-label={title} className="min-w-0">
      <Stack>
        <Typography as="h3" variant="subheading">
          {title}
        </Typography>
        {state.kind === "ready" ? (
          <div className="min-w-0">
            {children ?? <QueryState state={{ kind: "unavailable", message: strings.integration.embedUnavailable }} />}
          </div>
        ) : state.kind === "idle" ? (
          <Surface tone="subtle" padding="relaxed">
            <QueryState
              state={{ kind: "not-loaded", message: strings.integration.openWhenReady }}
              actions={onActivate && <Button onClick={onActivate}>{strings.integration.openEmbedded}</Button>}
            />
          </Surface>
        ) : state.kind === "loading" || state.kind === "failed" ? (
          <QueryState
            {...pageQueryProps(
              state.kind === "loading",
              state.kind === "failed" && state.message,
              strings.integration.opening,
              "card",
              onRetry,
            )}
          />
        ) : state.kind === "blocked" ? (
          <QueryState state={{ kind: "restricted", message: state.message }} />
        ) : state.kind === "unavailable" ? (
          <QueryState state={{ kind: "unavailable", message: state.message }} />
        ) : null}
        {href && (
          <Button asChild variant="outline" className="self-start">
            <a href={href} target="_blank" rel="noopener noreferrer">
              {strings.integration.openInNewTab}
            </a>
          </Button>
        )}
      </Stack>
    </section>
  );
}
