import { useId, useState, useRef, useLayoutEffect, type ReactNode } from "react";
import { File as FileIcon, FileAudio, FileImage, FileText, FileVideo } from "lucide-react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { cn } from "../../lib/utils";
import { useBrentwood } from "../ui/provider";

/** Owner-reported lifecycle; an empty collection represents the empty state. */
export type FileUploadState =
  | { kind: "selected" | "validating" | "queued" | "processing" | "complete" | "cancelled" }
  | { kind: "uploading"; progress?: number }
  | { kind: "rejected" | "failed"; detail: string };
export type AttachmentVersion = { id: string; label: string; dateLabel?: string };
export type AttachmentItem = {
  id: string;
  name: string;
  relativePath?: string;
  size?: number;
  mimeType?: string;
  dateLabel?: string;
  state: FileUploadState;
  versions?: readonly AttachmentVersion[];
  /** Explicit owner-authorized availability. Missing means unavailable. */
  actions?: Partial<
    Record<"preview" | "download" | "replace" | "remove" | "retry" | "cancel" | "downloadVersion", boolean>
  >;
};
export type FileSelectionResult = { file: File; rejection?: string; relativePath?: string };
export type FileUploadConstraints = { accept?: string; maxBytes?: number; maxFiles?: number };
export type AttachmentActions = {
  onPreview?: (id: string) => void;
  onDownload?: (id: string) => void;
  onReplace?: (id: string) => void;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDownloadVersion?: (id: string, versionId: string) => void;
};
const states: Record<FileUploadState["kind"], { tone: StatusTone }> = {
  selected: { tone: "neutral" },
  validating: { tone: "info" },
  queued: { tone: "info" },
  uploading: { tone: "info" },
  processing: { tone: "info" },
  complete: { tone: "success" },
  rejected: { tone: "danger" },
  failed: { tone: "danger" },
  cancelled: { tone: "neutral" },
};
function sizeLabel(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KiB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MiB";
}
function matchesAccept(file: File, accept?: string) {
  const tokens =
    accept
      ?.split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean) ?? [];
  if (!tokens.length) return true;
  const mime = file.type.toLowerCase(),
    name = file.name.toLowerCase();
  return tokens.some((token) =>
    token.startsWith(".")
      ? name.endsWith(token)
      : token.endsWith("/*")
        ? mime.startsWith(token.slice(0, -1))
        : mime === token,
  );
}
function FileTypeIcon({ mimeType = "" }: { mimeType?: string }) {
  const Icon = mimeType.startsWith("image/")
    ? FileImage
    : mimeType.startsWith("video/")
      ? FileVideo
      : mimeType.startsWith("audio/")
        ? FileAudio
        : mimeType === "application/pdf" || mimeType.startsWith("text/")
          ? FileText
          : FileIcon;
  return <Icon aria-hidden="true" className="size-[var(--icon-size-emphasis)] shrink-0 text-muted-foreground" />;
}
/** Controlled collection: no fetching, permission inference or lifecycle advancement. */
export function AttachmentCollection({
  items,
  label: labelProp,
  empty: emptyProp,
  readOnly = false,
  disabled = false,
  actions = {},
  className,
}: {
  items: readonly AttachmentItem[];
  label?: string;
  empty?: ReactNode;
  readOnly?: boolean;
  disabled?: boolean;
  actions?: AttachmentActions;
  className?: string;
}) {
  const { strings } = useBrentwood();
  const empty = emptyProp ?? strings.files.noAttachments;
  const label = labelProp ?? strings.files.attachments;
  const root = useRef<HTMLElement>(null);
  const pendingFocus = useRef<{ id: string; button: HTMLElement } | null>(null);
  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || pending.button.isConnected) return;
    pendingFocus.current = null;
    if (document.activeElement !== document.body) return;
    const row = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-attachment-id]") ?? []).find(
      (el) => el.dataset.attachmentId === pending.id,
    );
    (row ?? root.current)?.focus();
  });
  return (
    <section ref={root} tabIndex={-1} aria-label={label} className={cn("min-w-0", className)}>
      {items.length === 0 ? (
        <Typography as="p" tone="muted">
          {empty}
        </Typography>
      ) : (
        <ul className="divide-y divide-border border border-border bg-card">
          {items.map((item) => {
            const status = { ...states[item.state.kind], label: strings.status.upload[item.state.kind] };
            const commands = [
              {
                key: "preview",
                label: strings.files.action_preview,
                callback: actions.onPreview,
                available: item.state.kind === "complete",
              },
              {
                key: "download",
                label: strings.files.action_download,
                callback: actions.onDownload,
                available: item.state.kind === "complete",
              },
              {
                key: "replace",
                label: strings.files.action_replace,
                callback: actions.onReplace,
                available: !readOnly && item.state.kind === "complete",
              },
              { key: "remove", label: strings.files.action_remove, callback: actions.onRemove, available: !readOnly },
              {
                key: "retry",
                label: strings.files.action_retry,
                callback: actions.onRetry,
                available: !readOnly && ["failed", "cancelled"].includes(item.state.kind),
              },
              {
                key: "cancel",
                label: strings.files.action_cancel,
                callback: actions.onCancel,
                available:
                  !readOnly &&
                  ["selected", "validating", "queued", "uploading", "processing"].includes(item.state.kind),
              },
            ] as const;
            const progress = item.state.kind === "uploading" ? item.state.progress : undefined;
            const percent =
              progress !== undefined && Number.isFinite(progress) ? Math.min(100, Math.max(0, progress)) : undefined;
            return (
              <li
                key={item.id}
                data-attachment-id={item.id}
                tabIndex={-1}
                className="min-w-0 p-[var(--space-standard)]"
              >
                <Stack gap="compact">
                  <div className="flex min-w-0 items-start gap-[var(--space-standard)]">
                    <FileTypeIcon mimeType={item.mimeType} />
                    <div className="min-w-0 flex-1">
                      <Typography as="p" weight="strong">
                        {item.name}
                      </Typography>
                      {item.relativePath && (
                        <Typography as="p" variant="caption" tone="muted">
                          {item.relativePath}
                        </Typography>
                      )}
                      <Typography as="p" variant="caption" tone="muted">
                        {[item.size === undefined ? undefined : sizeLabel(item.size), item.mimeType, item.dateLabel]
                          .filter(Boolean)
                          .join(" · ")}
                      </Typography>
                    </div>
                  </div>
                  <div role="status" aria-atomic="true" className="min-w-0">
                    <span className="sr-only">{item.name}: </span>
                    <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                    {"detail" in item.state && (
                      <Typography as="p" className="mt-1">
                        {item.state.detail}
                      </Typography>
                    )}
                  </div>
                  {item.state.kind === "uploading" && (
                    <div className="min-w-0">
                      <progress
                        aria-label={strings.files.uploadProgress(item.name)}
                        max={100}
                        value={percent}
                        className="v7-native-progress block h-2 w-full"
                      />
                      {percent !== undefined && (
                        <Typography as="p" variant="caption" tone="muted" className="mt-1">
                          {Math.round(percent)}%
                        </Typography>
                      )}
                    </div>
                  )}
                  <Inline>
                    {commands.map(
                      (command) =>
                        command.available &&
                        item.actions?.[command.key] &&
                        command.callback && (
                          <Button
                            key={command.key}
                            variant="outline"
                            size="sm"
                            disabled={disabled}
                            aria-label={command.label + " " + item.name}
                            onClick={(event) => {
                              pendingFocus.current = { id: item.id, button: event.currentTarget };
                              command.callback?.(item.id);
                            }}
                          >
                            {command.label}
                          </Button>
                        ),
                    )}
                  </Inline>
                  {!!item.versions?.length && (
                    <details className="min-w-0 text-sm">
                      <summary className="min-h-11 cursor-pointer py-[var(--space-standard)] font-medium v7-focus-unbordered">
                        {strings.files.versionHistory(item.versions.length)}
                      </summary>
                      <ul className="space-y-[var(--space-compact)]">
                        {item.versions.map((version) => (
                          <li key={version.id} className="min-w-0 border-t border-border pt-[var(--space-compact)]">
                            <Inline justify="between">
                              <span className="min-w-0 [overflow-wrap:anywhere]">
                                {version.label}
                                {version.dateLabel ? " · " + version.dateLabel : ""}
                              </span>
                              {item.actions?.downloadVersion && actions.onDownloadVersion && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={disabled}
                                  aria-label={strings.files.downloadVersion(item.name, version.label)}
                                  onClick={() => actions.onDownloadVersion?.(item.id, version.id)}
                                >
                                  {strings.files.download}
                                </Button>
                              )}
                            </Inline>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </Stack>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
/** Selection and drop share advisory validation; the caller owns transfers and persistence. */
export function FileUploader({
  label,
  items,
  onSelectFiles,
  constraints = {},
  multiple = false,
  disabled = false,
  readOnly = false,
  required = false,
  description,
  error,
  actions,
  className,
  onSelectReplacement,
  allowFolder = false,
}: {
  label: string;
  items: readonly AttachmentItem[];
  onSelectFiles: (results: readonly FileSelectionResult[]) => void;
  constraints?: FileUploadConstraints;
  multiple?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  description?: string;
  error?: string;
  actions?: AttachmentActions;
  className?: string;
  onSelectReplacement?: (id: string, result: FileSelectionResult) => void;
  /** Native folder picker for multiple-file workflows. No directory traversal on drop. */
  allowFolder?: boolean;
}) {
  const { strings } = useBrentwood();
  const id = useId();
  const [dragging, setDragging] = useState(false);
  const [replacementId, setReplacementId] = useState<string>();
  const replacement = items.find(
    (item) => item.id === replacementId && item.state.kind === "complete" && item.actions?.replace,
  );
  const [announcement, setAnnouncement] = useState("");
  const selectionBatch = useRef(0);
  const occupied = items.filter((item) => !["rejected", "cancelled"].includes(item.state.kind)).length;
  const capacity = Math.max(0, Math.min(multiple ? Infinity : 1, constraints.maxFiles ?? Infinity) - occupied);
  const inactive = disabled || readOnly || capacity === 0;
  function select(files: readonly File[]) {
    if (inactive || !files.length) return;
    let remaining = capacity;
    const results = files.map((file) => {
      const rejection = !matchesAccept(file, constraints.accept)
        ? strings.files.typeNotAllowed
        : constraints.maxBytes !== undefined && file.size > constraints.maxBytes
          ? strings.files.tooLarge
          : remaining <= 0
            ? strings.files.countReached
            : undefined;
      if (!rejection) remaining--;
      return { file, rejection, relativePath: file.webkitRelativePath || undefined };
    });
    const rejected = results.filter((result) => result.rejection).length;
    selectionBatch.current++;
    setAnnouncement(strings.files.selectionResult(results.length - rejected, rejected, selectionBatch.current));
    onSelectFiles(results);
  }
  const limits = [
    constraints.accept ? strings.files.allowedTypes(constraints.accept) : undefined,
    constraints.maxBytes !== undefined ? strings.files.maxSize(sizeLabel(constraints.maxBytes)) : undefined,
    constraints.maxFiles !== undefined
      ? strings.files.maxFiles(constraints.maxFiles)
      : multiple
        ? undefined
        : strings.files.oneFile,
  ]
    .filter(Boolean)
    .join(". ");
  return (
    <Stack className={className}>
      {!readOnly && (
        <div
          role="group"
          aria-label={strings.files.dropArea(label)}
          className={cn(
            "min-w-0 border border-dashed p-[var(--space-standard)]",
            dragging && !inactive ? "border-selection bg-selection-surface" : "border-input bg-card",
          )}
          onDragOver={(event) => {
            event.preventDefault();
            if (!inactive) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            select(Array.from(event.dataTransfer.files));
          }}
        >
          <Field
            label={required ? strings.files.required(label) : label}
            error={error}
            description={[description, limits, capacity === 0 ? strings.files.limitReached : strings.files.instructions]
              .filter(Boolean)
              .join(" ")}
          >
            <Input
              id={id}
              type="file"
              accept={constraints.accept}
              multiple={multiple}
              disabled={inactive}
              aria-required={required || undefined}
              className="h-auto min-h-10 max-w-full py-[var(--space-compact)] file:me-3"
              onChange={(event) => {
                const files = Array.from(event.currentTarget.files ?? []);
                event.currentTarget.value = "";
                select(files);
              }}
            />
          </Field>
          {allowFolder && multiple && (
            <Field label={strings.files.chooseFolder(label)} description={strings.files.folderHint}>
              <Input
                type="file"
                multiple
                ref={(node) => {
                  node?.setAttribute("webkitdirectory", "");
                }}
                accept={constraints.accept}
                disabled={inactive}
                className="h-auto min-h-10 max-w-full py-[var(--space-compact)] file:me-3"
                onChange={(event) => {
                  const files = Array.from(event.currentTarget.files ?? []);
                  event.currentTarget.value = "";
                  select(files);
                }}
              />
            </Field>
          )}
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </div>
      )}
      {!readOnly && replacement && onSelectReplacement && (
        <div className="min-w-0 border border-border bg-card p-[var(--space-standard)]">
          <Stack gap="compact">
            <Field
              label={strings.files.replacementFor(replacement.name)}
              description={limits || strings.files.chooseReplacement}
            >
              <Input
                type="file"
                accept={constraints.accept}
                disabled={disabled}
                className="h-auto min-h-10 max-w-full py-[var(--space-compact)] file:me-3"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (!file || disabled) return;
                  const rejection = !matchesAccept(file, constraints.accept)
                    ? strings.files.typeNotAllowed
                    : constraints.maxBytes !== undefined && file.size > constraints.maxBytes
                      ? strings.files.tooLarge
                      : undefined;
                  onSelectReplacement(replacement.id, { file, rejection });
                  if (!rejection) setReplacementId(undefined);
                }}
              />
            </Field>
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              disabled={disabled}
              onClick={() => setReplacementId(undefined)}
            >
              {strings.files.cancelReplacement}
            </Button>
          </Stack>
        </div>
      )}
      <AttachmentCollection
        label={readOnly ? label : strings.files.attachmentsOf(label)}
        items={items}
        actions={onSelectReplacement ? { ...actions, onReplace: setReplacementId } : actions}
        disabled={disabled}
        readOnly={readOnly}
      />
    </Stack>
  );
}
