import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { useScopedBrentwood } from "../ui/core-context";
import { collectionStrings } from "../ui/pattern-strings";

const scopedStrings = { collection: collectionStrings };

export type DirectoryBulkAction = {
  id: string;
  label: string;
  onClick: (selectedKeys: ReadonlySet<string>) => void;
  disabled?: boolean;
  destructive?: boolean;
};

/** Only renders permitted actions supplied by the owning feature.
 * Server commands must independently authorize every selected record.
 */
export function DirectoryBulkActions({
  label,
  selectedKeys,
  selectedOnPage,
  actions,
  onClear,
  pending = false,
  children,
}: {
  label: string;
  selectedKeys: ReadonlySet<string>;
  selectedOnPage?: number;
  actions: readonly DirectoryBulkAction[];
  onClear: () => void;
  pending?: boolean;
  children?: ReactNode;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  if (!selectedKeys.size) return null;
  return (
    <section
      aria-label={strings.collection.bulkActions(label)}
      className="border-b border-border bg-muted/30 px-[var(--space-standard)] py-[var(--space-compact)]"
    >
      <Inline gap="standard" justify="end">
        <Typography as="p" variant="label" role="status" aria-live="polite" className="me-auto">
          {selectedOnPage !== undefined && selectedOnPage < selectedKeys.size
            ? strings.collection.selectionAcrossPages(selectedKeys.size, selectedOnPage)
            : strings.collection.recordsSelected(selectedKeys.size)}
        </Typography>
        <Inline gap="compact" justify="end" className="ms-auto min-w-0" data-bulk-actions="">
          <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={onClear}>
            {strings.collection.clearSelection}
          </Button>
          {children}
          {actions.map((action) => (
            <Button
              key={action.id}
              type="button"
              size="sm"
              variant={action.destructive ? "destructive" : "outline"}
              disabled={pending || action.disabled}
              onClick={() => action.onClick(selectedKeys)}
            >
              {action.label}
            </Button>
          ))}
        </Inline>
      </Inline>
    </section>
  );
}
