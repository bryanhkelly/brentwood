import { Button } from "../ui/button";
import { useBrentwood } from "../ui/full-context";
import { ActionFooter } from "./action-footer";

/**
 * Cursor paging for an administration table: the caller owns the cursors and omits a callback when
 * that page does not exist. Not a public export.
 */
export type CursorPaging = {
  onPreviousPage?: () => void;
  onNextPage?: () => void;
  /** Disables both while a page loads. */
  loading?: boolean;
};

export function CursorPageControls({
  paging,
  previousLabel: previousLabelProp,
  nextLabel: nextLabelProp,
  label: labelProp,
}: {
  paging: CursorPaging;
  previousLabel?: string;
  nextLabel?: string;
  /** Names the landmark; required when a page has more than one. */
  label?: string;
}) {
  const { strings } = useBrentwood();
  const previousLabel = previousLabelProp ?? strings.previous;
  const nextLabel = nextLabelProp ?? strings.next;
  return (
    <nav aria-label={labelProp ?? strings.pagination} aria-busy={paging.loading || undefined}>
      <ActionFooter layout="inline">
        <Button
          type="button"
          variant="outline"
          disabled={!paging.onPreviousPage || paging.loading}
          onClick={paging.onPreviousPage}
        >
          {previousLabel}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!paging.onNextPage || paging.loading}
          onClick={paging.onNextPage}
        >
          {nextLabel}
        </Button>
      </ActionFooter>
    </nav>
  );
}
