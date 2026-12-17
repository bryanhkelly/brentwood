import { useEffect, useRef } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { useBrentwood } from "../ui/full-context";

/** Native selection only. Validation, transport and persistence remain caller-owned. */
export function FileSelectionField({
  label,
  accept,
  file,
  onChange,
  disabled,
  required,
  description,
  error,
}: {
  label: string;
  accept?: string;
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
  required?: boolean;
  description?: string;
  error?: string;
}) {
  const { strings } = useBrentwood();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!file && input.current) input.current.value = "";
  }, [file]);
  return (
    <Stack gap="compact">
      <Field label={label} required={required} error={error} description={description}>
        <Input
          ref={input}
          type="file"
          accept={accept}
          disabled={disabled}
          className="h-auto min-h-10 max-w-full py-[var(--space-compact)] file:me-3"
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        />
      </Field>
      {file && (
        <Stack gap="compact" align="start">
          <Typography as="p" variant="caption" className="[overflow-wrap:anywhere]" role="status">
            {strings.files.selectedFile(file.name)}
          </Typography>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => {
              if (input.current) input.current.value = "";
              onChange(null);
              input.current?.focus();
            }}
          >
            {strings.files.clearFile}
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
