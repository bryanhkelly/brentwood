import { useId, useRef, useLayoutEffect, type ReactNode } from "react";
import { File as FileIcon, FileAudio, FileImage, FileText, FileVideo } from "lucide-react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { cn } from "../../lib/utils";
import { useScopedBrentwood } from "../ui/core-context";
import { filesStrings, statusStrings } from "../ui/pattern-strings";
import { RecordList, RecordRow } from "./record-list";
import { RecordCommand } from "./record-command";
import { DeferredContent } from "./deferred-feature-boundary";
import type { FileUploaderControls, FileUploaderContentProps } from "./file-uploader-content";

const scopedStrings = { files: filesStrings, status: statusStrings };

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
  const { strings } = useScopedBrentwood(scopedStrings);
  const empty = emptyProp ?? strings.files.noAttachments;
  const label = labelProp ?? strings.files.attachments;
  const prefix = useId();
  const root = useRef<HTMLElement>(null);
  const pendingFocus = useRef<{ id: string; button: HTMLElement } | null>(null);
  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || pending.button.isConnected) return;
    pendingFocus.current = null;
    if (document.activeElement !== document.body) return;
    const row = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-record-row]") ?? []).find(
      (el) => el.id === pending.id,
    );
    (row ?? root.current)?.focus();
  });
  return (
    <section
      ref={root}
      tabIndex={-1}
      aria-label={label}
      className={cn("min-w-0", className)}
      onClickCapture={(event) => {
        // A command may remove its own button; focus then returns to the same file's row.
        const button = event.target instanceof Element && event.target.closest("button");
        const row = button && button.closest("[data-record-row]");
        if (button && row) pendingFocus.current = { id: row.id, button };
      }}
    >
      {items.length === 0 ? (
        <Typography as="p" tone="muted">
          {empty}
        </Typography>
      ) : (
        <RecordList>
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
              <RecordRow
                key={item.id}
                id={prefix + item.id}
                tabIndex={-1}
                title={item.name}
                leading={<FileTypeIcon mimeType={item.mimeType} />}
                detail={
                  <>
                    {item.relativePath && <div>{item.relativePath}</div>}
                    {[item.size === undefined ? undefined : sizeLabel(item.size), item.mimeType, item.dateLabel]
                      .filter(Boolean)
                      .join(" · ")}
                  </>
                }
                actions={commands.map(
                  (command) =>
                    command.available &&
                    item.actions?.[command.key] &&
                    command.callback && (
                      <RecordCommand
                        label={command.label}
                        key={command.key}
                        disabled={disabled}
                        name={command.label + " " + item.name}
                        onClick={() => command.callback?.(item.id)}
                      />
                    ),
                )}
              >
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
                              <RecordCommand
                                label={strings.files.download}
                                disabled={disabled}
                                name={strings.files.downloadVersion(item.name, version.label)}
                                onClick={() => actions.onDownloadVersion?.(item.id, version.id)}
                              />
                            )}
                          </Inline>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </RecordRow>
            );
          })}
        </RecordList>
      )}
    </section>
  );
}

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: FileUploaderControls = {
  useScopedBrentwood,
  scopedStrings,
  sizeLabel,
  Stack,
  cn,
  Field,
  Input,
  Button,
  AttachmentCollection,
};

const loadFileUploader = () => import("./file-uploader-content").then((module) => ({ default: module.FileUploader }));
/** Selection and drop share advisory validation; the caller owns transfers and persistence. */
export function FileUploader(props: FileUploaderContentProps) {
  return <DeferredContent load={loadFileUploader} props={{ ...props, controls }} />;
}
