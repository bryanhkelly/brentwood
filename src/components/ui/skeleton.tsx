import { useBrentwood } from "./provider";

export type SkeletonKind = "text" | "record" | "list" | "card" | "table" | "media";

/** Non-interactive placeholder approximating the authorized content structure. */
export function Skeleton({ label: labelProp, kind = "text" }: { label?: string; kind?: SkeletonKind }) {
  const { strings } = useBrentwood();
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={labelProp ?? strings.loading}
      data-skeleton-kind={kind}
      className="can-skeleton min-w-0"
    >
      <span aria-hidden="true" className="can-skeleton-shape animate-pulse motion-reduce:animate-none" />
    </div>
  );
}
