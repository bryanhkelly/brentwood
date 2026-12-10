import { useId, type ReactNode } from "react";
import { Button, type ButtonProps } from "../ui/button";
import { cn } from "../../lib/utils";
import { Notice } from "./notice";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { useBrentwood } from "../ui/provider";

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
export function SaveStatus({ state }: { state: SaveState }) {
  const { strings } = useBrentwood();
  const view = { ...presentation[state.kind], label: strings.status.saveState[state.kind] };
  return (
    <div role="status" aria-live="polite" className="min-w-0 space-y-1">
      <StatusBadge tone={view.tone}>{view.label}</StatusBadge>
      {"detail" in state && <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">{state.detail}</p>}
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
  const { strings } = useBrentwood();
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
  const { strings } = useBrentwood();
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
      <p className="font-semibold">
        {title}: {strings.status.operation[state.kind]}
      </p>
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
