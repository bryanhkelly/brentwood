import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { SelectionCard } from "./selection-card";
import { WorkspacePanel, StatusBadge, type StatusTone } from "./workspace-panel";
import { RecordFacts } from "./record-layout";
import { WorkspaceNotice } from "./notice";
import { EmptyState } from "./empty-state";
import { QueryState } from "./query-state";

export type StructuralTemplateOption = {
  id: string;
  label: string;
  description?: string;
  thumbnail?: ReactNode;
  disabled?: boolean;
};
export type TemplatePreviewMode = "desktop" | "mobile";
/** Administrative preview only. Structure, pages and preview renderer are caller-owned;
 * no public-site templates, brand palettes, fonts or content are embedded here. */
export function StructuralTemplatePicker({
  options,
  value,
  onChange,
  pages,
  page,
  onPageChange,
  mode,
  onModeChange,
  preview,
  disabled = false,
}: {
  options: readonly StructuralTemplateOption[];
  value: string;
  onChange: (id: string) => void;
  pages: readonly { id: string; label: string }[];
  page: string;
  onPageChange: (id: string) => void;
  mode: TemplatePreviewMode;
  onModeChange: (mode: TemplatePreviewMode) => void;
  preview?: ReactNode;
  disabled?: boolean;
}) {
  const group = useId();
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="font-semibold">Choose a layout</legend>
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(15rem,20rem)_minmax(0,1fr)]">
        <Stack gap="compact">
          {options.map((option) => (
            <SelectionCard
              key={option.id}
              kind="radio"
              name={group}
              value={option.id}
              title={option.label}
              detail={option.description}
              media={option.thumbnail}
              checked={value === option.id}
              disabled={disabled || option.disabled}
              onChange={(checked) => {
                if (checked) onChange(option.id);
              }}
            />
          ))}
          {!options.length && <EmptyState title="No layouts supplied" />}
        </Stack>
        <WorkspacePanel title="Selected layout preview">
          <Stack>
            <Field label="Preview page">
              <Select value={page} onChange={(event) => onPageChange(event.target.value)}>
                {pages.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Inline role="group" aria-label="Preview viewport">
              {(["desktop", "mobile"] as const).map((item) => (
                <Button
                  key={item}
                  variant={item === mode ? "outline-selected" : "outline"}
                  aria-pressed={item === mode}
                  disabled={disabled}
                  onClick={() => onModeChange(item)}
                >
                  {item === "desktop" ? "Desktop" : "Mobile"}
                </Button>
              ))}
            </Inline>
            <div className={mode === "mobile" ? "mx-auto w-full max-w-64 min-w-0" : "w-full min-w-0"}>
              {preview ?? (
                <Typography as="p" tone="muted">
                  Preview unavailable.
                </Typography>
              )}
            </div>
          </Stack>
        </WorkspacePanel>
      </div>
    </fieldset>
  );
}
export type ReadinessRequirement = {
  id: string;
  label: string;
  state: "ready" | "pending" | "blocked" | "unavailable";
  detail?: string;
  sourceLabel?: string;
  reviewAllowed?: boolean;
};
const readinessLabels: Record<ReadinessRequirement["state"], { label: string; tone: StatusTone }> = {
  ready: { label: "Ready", tone: "success" },
  pending: { label: "Pending", tone: "info" },
  blocked: { label: "Blocked", tone: "attention" },
  unavailable: { label: "Unavailable", tone: "neutral" },
};
/** Independently observed requirements; no aggregate approval or publication inferred. */
export function ReadinessRequirements({
  title = "Readiness requirements",
  items,
  onReview,
  onRefresh,
  refreshing = false,
  disabled = false,
  description,
}: {
  title?: string;
  items: readonly ReadinessRequirement[];
  onReview?: (id: string) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  disabled?: boolean;
  description?: string;
}) {
  return (
    <WorkspacePanel
      title={title}
      description={description}
      actions={
        onRefresh && (
          <Button
            variant="outline"
            size="sm"
            disabled={disabled || refreshing}
            loading={refreshing}
            loadingLabel="Refreshing…"
            onClick={onRefresh}
          >
            Refresh readiness
          </Button>
        )
      }
    >
      {!items.length ? (
        <EmptyState title="No requirements supplied" />
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.id} className="min-w-0 py-3 first:pt-0">
              <Stack gap="compact">
                <Inline justify="between" align="start">
                  <Typography as="h3" variant="subheading">
                    {item.label}
                  </Typography>
                  <StatusBadge tone={readinessLabels[item.state].tone}>{readinessLabels[item.state].label}</StatusBadge>
                </Inline>
                {item.detail && <Typography as="p">{item.detail}</Typography>}
                {item.sourceLabel && (
                  <Typography as="p" variant="caption" tone="muted">
                    {item.sourceLabel}
                  </Typography>
                )}
                {item.reviewAllowed && onReview && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    className="self-start"
                    aria-label={"Review " + item.label}
                    onClick={() => onReview(item.id)}
                  >
                    Review
                  </Button>
                )}
              </Stack>
            </li>
          ))}
        </ul>
      )}
    </WorkspacePanel>
  );
}
export type RecipientConsentItem = {
  id: string;
  label: string;
  state: "recorded" | "suppressed" | "unknown" | "withdrawn";
  sourceLabel?: string;
  dateLabel?: string;
  detail?: string;
  removeAllowed?: boolean;
  withdrawAllowed?: boolean;
};
const consentLabels: Record<RecipientConsentItem["state"], { label: string; tone: StatusTone }> = {
  recorded: { label: "Consent recorded", tone: "success" },
  suppressed: { label: "Suppressed", tone: "attention" },
  unknown: { label: "Consent unconfirmed", tone: "neutral" },
  withdrawn: { label: "Withdrawn", tone: "neutral" },
};
/** Removal from a list and consent withdrawal are separate review intents. */
export function RecipientConsentCollection({
  items,
  onReviewRemoval,
  onReviewWithdrawal,
  pagination,
  loading,
  error,
  onRetry,
  disabled = false,
}: {
  items: readonly RecipientConsentItem[];
  onReviewRemoval?: (id: string) => void;
  onReviewWithdrawal?: (id: string) => void;
  pagination?: ReactNode;
  loading?: string;
  error?: string;
  onRetry?: () => void;
  disabled?: boolean;
}) {
  return (
    <section aria-label="Recipient consent" className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          Recipient consent
        </Typography>
        <QueryState
          loading={loading}
          error={error}
          onRetry={onRetry}
          isEmpty={!items.length && !pagination}
          empty={<EmptyState title="No recipients supplied" />}
        >
          {!items.length ? (
            <EmptyState title="No recipients supplied" />
          ) : (
            <ul className="divide-y divide-border border border-border">
              {items.map((item) => (
                <li key={item.id} className="min-w-0 p-3">
                  <Stack gap="compact">
                    <Inline justify="between" align="start">
                      <Typography as="h3" variant="subheading" className="[overflow-wrap:anywhere]">
                        {item.label}
                      </Typography>
                      <StatusBadge tone={consentLabels[item.state].tone}>{consentLabels[item.state].label}</StatusBadge>
                    </Inline>
                    {(item.sourceLabel || item.dateLabel) && (
                      <Typography as="p" variant="caption" tone="muted">
                        {[item.sourceLabel, item.dateLabel].filter(Boolean).join(" · ")}
                      </Typography>
                    )}
                    {item.detail && <Typography as="p">{item.detail}</Typography>}
                    <Inline>
                      {item.removeAllowed && onReviewRemoval && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={disabled}
                          aria-label={"Review removal of " + item.label}
                          onClick={() => onReviewRemoval(item.id)}
                        >
                          Review removal
                        </Button>
                      )}
                      {item.withdrawAllowed && onReviewWithdrawal && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={disabled}
                          aria-label={"Review consent withdrawal for " + item.label}
                          onClick={() => onReviewWithdrawal(item.id)}
                        >
                          Review consent withdrawal
                        </Button>
                      )}
                    </Inline>
                  </Stack>
                </li>
              ))}
            </ul>
          )}
          {pagination}
        </QueryState>
      </Stack>
    </section>
  );
}
export type OperationalFactState = {
  id: string;
  label: string;
  value: ReactNode;
  stateLabel?: string;
  tone?: StatusTone;
  detail?: string;
};
/** Independently sourced commercial and operating facts. No summing, settlement,
 * entitlement, registration, publication or approval inference. */
export function OperationalFactSummary({
  title,
  description,
  facts,
  notice,
  actions,
}: {
  title: string;
  description?: string;
  facts: readonly OperationalFactState[];
  notice?: string;
  actions?: ReactNode;
}) {
  return (
    <WorkspacePanel title={title} description={description}>
      <Stack>
        {!facts.length ? (
          <EmptyState title="No facts supplied" />
        ) : (
          <ul className="grid min-w-0 gap-3 sm:grid-cols-2">
            {facts.map((fact) => (
              <li key={fact.id} className="min-w-0">
                <Surface tone="subtle" padding="standard">
                  <Stack gap="compact">
                    <RecordFacts columns={1} items={[{ label: fact.label, value: fact.value }]} />
                    {fact.stateLabel && <StatusBadge tone={fact.tone ?? "neutral"}>{fact.stateLabel}</StatusBadge>}
                    {fact.detail && (
                      <Typography as="p" variant="caption" tone="muted">
                        {fact.detail}
                      </Typography>
                    )}
                  </Stack>
                </Surface>
              </li>
            ))}
          </ul>
        )}
        {notice && <WorkspaceNotice announcement="off">{notice}</WorkspaceNotice>}
        {actions}
      </Stack>
    </WorkspacePanel>
  );
}
