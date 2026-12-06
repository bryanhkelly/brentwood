export type BreadcrumbItem = { id: string; label: string; href?: string; current?: boolean };

/** Ordered trail. The current item is text, not a link. Place inside PageHeader's breadcrumb slot. */
export function Breadcrumbs({ items }: { items: readonly BreadcrumbItem[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {items.map((item, index) => (
        <li key={item.id} className="flex min-w-0 items-center gap-2">
          {index > 0 && (
            <span aria-hidden="true" className="text-muted-foreground">
              /
            </span>
          )}
          {item.current || !item.href ? (
            <span
              aria-current={item.current ? "page" : undefined}
              className={item.current ? "font-semibold text-foreground" : undefined}
            >
              {item.label}
            </span>
          ) : (
            <a
              href={item.href}
              className="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {item.label}
            </a>
          )}
        </li>
      ))}
    </ol>
  );
}
