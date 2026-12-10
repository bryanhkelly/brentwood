import { Typography } from "./typography";

export type BreadcrumbItem = { id: string; label: string; href?: string; current?: boolean };

/** Ordered trail. The current item is text, not a link. Place inside PageHeader's breadcrumb slot. */
export function Breadcrumbs({ items }: { items: readonly BreadcrumbItem[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-[var(--space-compact)]">
      {items.map((item, index) => (
        <li key={item.id} className="flex min-w-0 items-center gap-[var(--space-compact)]">
          {index > 0 && (
            <span aria-hidden="true" className="text-muted-foreground">
              /
            </span>
          )}
          {item.current || !item.href ? (
            <Typography
              aria-current={item.current ? "page" : undefined}
              weight={item.current ? "strong" : "normal"}
              tone={item.current ? "default" : "inherit"}
            >
              {item.label}
            </Typography>
          ) : (
            <a href={item.href} className="underline-offset-4 hover:underline v7-focus-unbordered">
              {item.label}
            </a>
          )}
        </li>
      ))}
    </ol>
  );
}
