import { Button } from "../ui/button";

/** Opens a record by link when it has a destination, otherwise by the caller's command. */
export type RecordTarget = { href?: string; onOpen?: never } | { onOpen?: () => void; href?: never };

export function recordTarget(href?: string, onOpen?: () => void): RecordTarget {
  return href === undefined ? { onOpen } : { href };
}

/** One command in a record row. `name` adds the record, so "Review" is not repeated without context. */
export function RecordCommand({
  label,
  name,
  disabled,
  onClick,
}: {
  label: string;
  name: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button variant="outline" size="sm" disabled={disabled} aria-label={name} onClick={onClick}>
      {label}
    </Button>
  );
}
