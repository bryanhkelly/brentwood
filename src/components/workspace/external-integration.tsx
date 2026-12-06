import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { QueryState } from "./query-state";
import { WorkspaceNotice } from "./notice";
import { RecordFacts } from "./record-layout";
import { useBrentwood } from "../ui/provider";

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
  const { strings } = useBrentwood();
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
        <WorkspaceNotice tone={state.kind === "failed" ? "danger" : "attention"}>{state.message}</WorkspaceNotice>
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
  const { strings } = useBrentwood();
  const presentation = { ...connectionLabels[state.kind], label: strings.status.connection[state.kind] };
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Inline justify="between" align="start">
          <Inline>
            {provider.icon}
            <Typography as="h3" variant="subheading">
              {provider.label}
            </Typography>
          </Inline>
          <StatusBadge tone={presentation.tone}>{presentation.label}</StatusBadge>
        </Inline>
        <span role="status" aria-atomic="true" className="sr-only">
          {provider.label}: {presentation.label}
          {"detail" in state ? ": " + state.detail : ""}
        </span>
        {accountLabel && (
          <RecordFacts items={[{ label: strings.integration.connectedAccount, value: accountLabel }]} columns={1} />
        )}
        {"detail" in state && (
          <Typography as="p" variant="body">
            {state.detail}
          </Typography>
        )}
        <Inline>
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
        </Inline>
      </Stack>
    </Surface>
  );
}
export type ExternalSessionState =
  { kind: "scheduled" | "ready" | "ended" } | { kind: "unavailable" | "failed"; detail: string };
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
  const { strings } = useBrentwood();
  const status = { ...sessionLabels[state.kind], label: strings.status.session[state.kind] },
    href = safeExternalUrl(joinHref);
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Inline justify="between" align="start">
          <Typography as="h3" variant="subheading">
            {title}
          </Typography>
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        </Inline>
        <Inline>
          {provider.icon}
          <Typography as="p" variant="caption">
            {provider.label}
          </Typography>
        </Inline>
        {timeLabel && (
          <Typography as="p" variant="caption" tone="muted">
            {timeLabel}
          </Typography>
        )}
        {description && <Typography as="p">{description}</Typography>}
        {"detail" in state && (
          <WorkspaceNotice tone={state.kind === "failed" ? "danger" : "attention"}>{state.detail}</WorkspaceNotice>
        )}
        {state.kind === "ready" && (
          <Inline>
            {embedAllowed && onOpenEmbedded && (
              <Button disabled={disabled} onClick={onOpenEmbedded}>
                {strings.integration.openInWorkspace}
              </Button>
            )}
            {externalAllowed && href && !disabled && (
              <Button asChild variant="outline">
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {strings.integration.openInNewTab}
                </a>
              </Button>
            )}
          </Inline>
        )}
        {state.kind === "failed" && onRetry && (
          <Button variant="outline" disabled={disabled} className="self-start" onClick={onRetry}>
            {strings.common.retry}
          </Button>
        )}
      </Stack>
    </Surface>
  );
}
export type EmbeddedExperienceState =
  { kind: "idle" | "loading" | "ready" } | { kind: "blocked" | "failed" | "unavailable"; message: string };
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
  const { strings } = useBrentwood();
  const href = externalAllowed ? safeExternalUrl(externalHref) : undefined;
  return (
    <section aria-label={title} className="min-w-0">
      <Stack>
        <Typography as="h3" variant="subheading">
          {title}
        </Typography>
        {state.kind === "ready" ? (
          <div className="min-w-0">
            {children ?? <WorkspaceNotice tone="attention">{strings.integration.embedUnavailable}</WorkspaceNotice>}
          </div>
        ) : state.kind === "idle" ? (
          <Surface tone="subtle" padding="relaxed">
            <Stack align="center">
              <Typography as="p">{strings.integration.openWhenReady}</Typography>
              {onActivate && <Button onClick={onActivate}>{strings.integration.openEmbedded}</Button>}
            </Stack>
          </Surface>
        ) : state.kind === "loading" ? (
          <QueryState loading={strings.integration.opening} />
        ) : "message" in state ? (
          <WorkspaceNotice tone={state.kind === "failed" ? "danger" : "attention"}>
            {state.message}
            {state.kind === "failed" && onRetry && (
              <div className="mt-2">
                <Button variant="outline" onClick={onRetry}>
                  {strings.common.retry}
                </Button>
              </div>
            )}
          </WorkspaceNotice>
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
