import { Children, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { identityFallbackIcon, type RecordIdentityKind } from "./header-foundation";
import { Avatar } from "./workspace-panel";
import { recordTarget, type RecordTarget } from "./record-command";

export type RecordListProps = {
  /** Accessible name. Shown as a heading when `headingLevel` is set. */
  label?: string;
  /** Shows the label as a heading and makes the list a named section. */
  headingLevel?: "h2" | "h3";
  /** Order carries meaning, such as a sequence or history. */
  ordered?: boolean;
  /** `plain` is for a list inside a panel that already has a boundary. */
  presentation?: "framed" | "plain";
  /** Shown instead of the list when it has no rows. A string becomes an empty state. */
  empty?: ReactNode;
  /** `RecordRow` elements. */
  children?: ReactNode;
};

/** The one list of records: divided rows with the same anatomy, spacing and command placement everywhere. */
export function RecordList({
  label,
  headingLevel,
  ordered = false,
  presentation = "framed",
  empty,
  children,
}: RecordListProps) {
  const List = ordered ? "ol" : "ul";
  const list =
    Children.toArray(children).length > 0 ? (
      <List
        aria-label={headingLevel ? undefined : label}
        data-record-list={presentation}
        className={cn(
          "min-w-0 divide-y divide-border",
          presentation === "framed"
            ? "border border-border bg-card [&>li]:px-[var(--space-standard)]"
            : "[&>li:first-child]:pt-0 [&>li:last-child]:pb-0",
        )}
      >
        {children}
      </List>
    ) : typeof empty === "string" ? (
      <EmptyState title={empty} />
    ) : (
      empty
    );
  if (!headingLevel) return <>{list}</>;
  return (
    <section aria-label={label} className="min-w-0">
      <Stack>
        <Typography as={headingLevel} variant="subheading">
          {label}
        </Typography>
        {list}
      </Stack>
    </section>
  );
}

/** The one control that opens a record. `stretch` extends its target over the positioned ancestor. */
function RecordTitle({ name, href, onOpen, stretch }: { name: string; stretch?: boolean } & RecordTarget) {
  const target = stretch ? "after:absolute after:inset-0" : undefined;
  if (href)
    return (
      <Link variant="entity" href={href} className={target}>
        {name}
      </Link>
    );
  if (!onOpen) return <>{name}</>;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn("min-h-6 text-start hover:underline v7-focus-unbordered", target)}
    >
      {name}
    </button>
  );
}

/** `href` or `onOpen` opens the record from its title; without commands or content, from the whole row. */
export type RecordRowProps = {
  title: string;
  /** Set when rows are sections of the page; omit for short entries. */
  headingLevel?: "h2" | "h3" | "h4";
  /** A short date, time or position in a fixed column that orders the rows. */
  lead?: ReactNode;
  /** Decorative identity: an avatar, file type or activity icon. */
  leading?: ReactNode;
  /** One quiet line above the title, such as a category or time. */
  context?: ReactNode;
  /** Quiet supporting facts below the title. */
  detail?: ReactNode;
  status?: ReactNode;
  /** Commands for this record, always at the end of the row. */
  actions?: ReactNode;
  /** Supporting content below the title, aligned with it. */
  children?: ReactNode;
} & RecordTarget &
  Pick<ComponentProps<"li">, "id" | "tabIndex">;

/** One record: identity, title, facts, then status and commands at the trailing edge. */
export function RecordRow({
  title,
  href,
  onOpen,
  headingLevel,
  lead,
  leading,
  context,
  detail,
  status,
  actions,
  children,
  ...item
}: RecordRowProps) {
  const opens = !!(href || onOpen) && !actions && !children;
  const target = recordTarget(href, onOpen);
  return (
    <li
      {...item}
      data-record-row=""
      className={cn(
        "flex min-w-0 gap-[var(--space-standard)] py-[var(--table-cell-comfortable)]",
        leading && !children && !lead ? "items-center" : "items-start",
        opens && "relative hover:bg-muted/50",
      )}
    >
      {lead && (
        <Typography tone="muted" className="w-20 shrink-0 wrap-break-word tabular-nums">
          {lead}
        </Typography>
      )}
      {leading && <span className="shrink-0">{leading}</span>}
      <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-[var(--space-standard)] gap-y-[var(--space-compact)]">
        <div className="grid min-w-0 flex-1 basis-40 gap-[var(--space-compact)] wrap-break-word">
          <div className="min-w-0">
            {context && (
              <Typography as="div" variant="caption" tone="muted">
                {context}
              </Typography>
            )}
            <Typography as={headingLevel ?? "div"} weight="strong">
              <RecordTitle name={title} stretch={opens} {...target} />
            </Typography>
            {detail && (
              <Typography as="div" variant="caption" tone="muted">
                {detail}
              </Typography>
            )}
          </div>
          {children}
        </div>
        {(status || actions) && (
          <div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-[var(--space-compact)]">
            {status}
            {actions && (
              <div
                className="flex min-w-0 flex-wrap items-center justify-end gap-[var(--space-compact)]"
                data-row-actions=""
              >
                {actions}
              </div>
            )}
          </div>
        )}
      </div>
      {opens && (
        <span className="shrink-0 self-center text-primary">
          <ProductIcon name="forward" />
        </span>
      )}
    </li>
  );
}

export type EntityIdentityProps = {
  name: string;
  /** Adds the photo, mark or icon. Omit when the column needs the name only. */
  kind?: RecordIdentityKind;
  imageSrc?: string;
  /** One secondary fact, such as an email or identifier. */
  detail?: ReactNode;
} & RecordTarget;

/** Photo or mark, name and one fact for a person or record in a row or table cell. One control opens it. */
export function EntityIdentity({ name, kind, imageSrc, detail, href, onOpen }: EntityIdentityProps) {
  const target = recordTarget(href, onOpen);
  return (
    <div className="relative flex min-w-0 items-center gap-[var(--space-standard)]">
      {kind && (
        <Avatar
          name={name}
          photoSrc={imageSrc}
          shape={kind === "person" ? "circle" : "square"}
          fallbackIcon={identityFallbackIcon(kind)}
        />
      )}
      <div className="min-w-0 wrap-break-word">
        <Typography as="div" weight="strong">
          <RecordTitle name={name} stretch {...target} />
        </Typography>
        {detail && (
          <Typography as="div" variant="caption" tone="muted">
            {detail}
          </Typography>
        )}
      </div>
    </div>
  );
}
