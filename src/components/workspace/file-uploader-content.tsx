import { useId, useRef, useState } from "react";
import type { AttachmentActions, AttachmentItem, FileSelectionResult, FileUploadConstraints } from "./file-uploader";
import type { PatternStrings } from "../ui/pattern-strings";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type FileUploaderControls = {
  useScopedBrentwood: typeof import("../ui/core-context").useScopedBrentwood;
  scopedStrings: Pick<PatternStrings, "files" | "status">;
  sizeLabel: (bytes: number) => string;
  Stack: typeof import("../ui/layout").Stack;
  cn: typeof import("../../lib/utils").cn;
  Field: typeof import("../ui/field").Field;
  Input: typeof import("../ui/input").Input;
  Button: typeof import("../ui/button").Button;
  AttachmentCollection: typeof import("./file-uploader").AttachmentCollection;
};

export type FileUploaderContentProps = {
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
};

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

export function FileUploader({
  controls,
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
}: FileUploaderContentProps & { controls: FileUploaderControls }) {
  const { useScopedBrentwood, scopedStrings, sizeLabel, Stack, cn, Field, Input, Button, AttachmentCollection } =
    controls;
  const { strings } = useScopedBrentwood(scopedStrings);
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
