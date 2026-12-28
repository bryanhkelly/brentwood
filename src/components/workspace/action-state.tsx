import { useId, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { Button, type ButtonProps } from "../ui/button";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { cn } from "../../lib/utils";
import { Notice } from "./notice";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { useScopedBrentwood } from "../ui/core-context";
import { statusStrings, commonStrings } from "../ui/pattern-strings";

const scopedStrings = { status: statusStrings, common: commonStrings };

/** Controlled view state only. Callers supply confirmed outcomes from their command. */
export type SaveState =
  | { kind: "unchanged" | "ready" | "saving" | "saved" }
  | { kind: "blocked" | "failed" | "conflict" | "partial"; detail: string };
const presentation: Record<SaveState["kind"], { tone: StatusTone }> = {
  unchanged: { tone: "neutral" },
  ready: { tone: "attention" },
  saving: { tone: "info" },
  saved: { tone: "success" },
  blocked: { tone: "attention" },
  failed: { tone: "danger" },
  conflict: { tone: "attention" },
  partial: { tone: "attention" },
};
export function SaveStatus({
  state,
  presentation: layout = "badge",
  label: labelProp,
  timeLabel,
}: {
  state: SaveState;
  /** "inline" is a quiet confirmation for a page whose work saves continuously. */
  presentation?: "badge" | "inline";
  /** Names what was saved when the default state name is too general. */
  label?: string;
  /** When the confirmed save happened, already formatted by the owner. */
  timeLabel?: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const view = { ...presentation[state.kind], label: labelProp ?? strings.status.saveState[state.kind] };
  return (
    <div role="status" aria-live="polite" className="min-w-0 space-y-[var(--space-compact)]">
      {layout === "inline" && state.kind === "saved" ? (
        <Inline gap="compact">
          <span className="inline-flex items-center gap-[var(--space-compact)] text-status-success-foreground">
            <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
            <Typography weight="strong" tone="inherit">
              {view.label}
            </Typography>
          </span>
          {timeLabel && (
            <Typography variant="caption" tone="muted">
              {timeLabel}
            </Typography>
          )}
        </Inline>
      ) : layout === "inline" ? (
        <Typography
          variant="caption"
          weight="strong"
          tone={view.tone === "danger" ? "inherit" : "muted"}
          className={cn(view.tone === "danger" && "text-destructive")}
        >
          {view.label}
        </Typography>
      ) : (
        <StatusBadge tone={view.tone}>{view.label}</StatusBadge>
      )}
      {"detail" in state && (
        <Typography as="p" tone="muted">
          {state.detail}
        </Typography>
      )}
    </div>
  );
}

/** Does not own mutation or permission decisions. Partial/conflict requires recovery,
 * never a blind repeat of a possibly committed command. */
export function SaveButton({
  state,
  label: labelProp,
  onSave,
  recovery,
  className,
  size,
}: {
  state: SaveState;
  label?: string;
  onSave: () => void;
  recovery?: ReactNode;
} & Pick<ButtonProps, "className" | "size">) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const label = labelProp ?? strings.common.saveAndContinue;
  const reasonId = useId();
  const canSave = state.kind === "ready" || state.kind === "failed";
  return (
    <div className={cn("min-w-0 space-y-[var(--space-compact)]", className)}>
      <div id={reasonId}>
        <SaveStatus state={state} />
      </div>
      <Button
        size={size}
        type="button"
        disabled={!canSave}
        loading={state.kind === "saving"}
        loadingLabel={strings.common.saving}
        aria-describedby={reasonId}
        onClick={onSave}
      >
        {state.kind === "failed" ? "Retry save" : label}
      </Button>
      {recovery}
    </div>
  );
}

export type OperationState =
  | { kind: "idle" | "queued" | "running" | "succeeded" | "cancelled" }
  | { kind: "paused"; detail: string }
  | { kind: "failed" | "partial" | "unavailable"; detail: string };
export function AsyncOperationStatus({
  title,
  state,
  recovery,
}: {
  title: string;
  state: OperationState;
  recovery?: ReactNode;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const tone =
    state.kind === "succeeded"
      ? "success"
      : state.kind === "failed"
        ? "danger"
        : state.kind === "partial" || state.kind === "unavailable" || state.kind === "paused"
          ? "attention"
          : "info";
  return (
    <Notice tone={tone}>
      <Typography as="p" weight="strong">
        {title}: {strings.status.operation[state.kind]}
      </Typography>
      {"detail" in state && <p>{state.detail}</p>}
      {recovery && <div className="mt-[var(--space-compact)]">{recovery}</div>}
    </Notice>
  );
}

/** @deprecated Use SaveStatus. Same canonical implementation; retained for V1 migration. */
export const ActionStateIndicator = SaveStatus;

/** @deprecated Use SaveButton. Same canonical implementation; retained for V1 migration. */
export const SaveAction = SaveButton;

/** @deprecated Use SaveState. Same canonical type; retained for V1 migration. */
export type ActionState = SaveState;
