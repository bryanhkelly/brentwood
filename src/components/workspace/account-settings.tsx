import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Grid, Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { PersonCard } from "./record-layout";

/** Account navigation belongs inside the account experience, never in workspace navigation. */
export function AccountPageNavigation({
  overviewHref,
  workspaceHref,
}: {
  overviewHref?: string;
  workspaceHref: string;
}) {
  return (
    <Inline gap="standard">
      <Link href={workspaceHref} variant="standalone">
        Return to workspace
      </Link>
      {overviewHref && <Link href={overviewHref}>Settings</Link>}
    </Inline>
  );
}

export function AccountIdentityCard({
  name,
  detail,
  email,
  photoSrc,
  profileHref,
  profileLabel,
}: {
  name: string;
  detail: string;
  email?: string;
  photoSrc?: string;
  profileHref: string;
  profileLabel: string;
}) {
  return (
    <section aria-label="Account identity">
      <PersonCard
        name={name}
        photoSrc={photoSrc}
        detail={detail}
        headingLevel="h2"
        orientation="horizontal"
        size="md"
        actions={
          <Link href={profileHref} variant="standalone">
            {profileLabel}
          </Link>
        }
      >
        {email && (
          <Typography as="p" variant="caption" tone="muted">
            {email}
          </Typography>
        )}
      </PersonCard>
    </section>
  );
}

export type AccountSettingsGroup = {
  title: string;
  description: string;
  items: readonly { id: string; label: string; description: string; href: string; icon: ReactNode }[];
};

/** Search and authorization are owned by the caller. Every destination is a real link. */
export function AccountSettingsDirectory({
  groups,
  emptyMessage,
  currentId,
  search,
  children,
}: {
  groups: readonly AccountSettingsGroup[];
  emptyMessage: string;
  currentId?: string;
  search?: ReactNode;
  children?: ReactNode;
}) {
  const visible = groups.filter((group) => group.items.length > 0);
  if (!children) {
    // Keep related groups intact and preserve column-major reading order at every width.
    const weight = (group: AccountSettingsGroup) => group.items.length + 1;
    const total = visible.reduce((sum, group) => sum + weight(group), 0);
    let split = visible.length;
    let bestDifference = Infinity;
    let leftWeight = 0;
    for (let index = 1; index < visible.length; index++) {
      leftWeight += weight(visible[index - 1]);
      const difference = Math.abs(total - 2 * leftWeight);
      if (difference < bestDifference) {
        bestDifference = difference;
        split = index;
      }
    }
    const columns = [visible.slice(0, split), visible.slice(split)].filter((column) => column.length);
    return (
      <nav aria-label="Settings categories">
        <Stack gap="standard">
          {search}
          {columns.length ? (
            <Grid columns={columns.length === 1 ? 1 : 2} align="start">
              {columns.map((column) => (
                <Stack key={column[0].title} data-account-settings-column>
                  {column.map((group) => (
                    <section key={group.title} className="min-w-0 border border-border bg-card">
                      <div className="border-b border-border p-[var(--space-standard)]">
                        <Typography as="h2" variant="section">
                          {group.title}
                        </Typography>
                        <Typography as="p" tone="muted" variant="caption">
                          {group.description}
                        </Typography>
                      </div>
                      <Stack gap="none" className="divide-y divide-border">
                        {group.items.map((item) => (
                          <Link
                            key={item.id}
                            href={item.href}
                            variant="standalone"
                            className="flex min-h-14 min-w-0 items-center gap-[var(--space-standard)] p-[var(--space-standard)] hover:bg-muted hover:no-underline"
                          >
                            <span aria-hidden="true" className="shrink-0 text-primary">
                              {item.icon}
                            </span>
                            <span className="min-w-0 flex-1 break-words">
                              <span className="block font-semibold">{item.label}</span>
                              <span className="block text-xs font-normal leading-5 text-muted-foreground">
                                {item.description}
                              </span>
                            </span>
                            <ChevronRight
                              aria-hidden="true"
                              className="size-4 shrink-0 text-muted-foreground rtl:rotate-180"
                            />
                          </Link>
                        ))}
                      </Stack>
                    </section>
                  ))}
                </Stack>
              ))}
            </Grid>
          ) : (
            <Typography as="p" role="status" tone="muted">
              {emptyMessage}
            </Typography>
          )}
        </Stack>
      </nav>
    );
  }
  const navigation = (
    <nav aria-label="Settings categories" className="min-w-0 border border-border bg-card">
      {search && <div className="border-b border-border p-[var(--space-standard)]">{search}</div>}
      <div className="max-h-80 divide-y divide-border overflow-y-auto lg:max-h-none lg:overflow-visible">
        {visible.map((group) => (
          <section key={group.title} className="min-w-0 p-[var(--space-standard)]">
            <Typography
              as="h2"
              variant="caption"
              tone="muted"
              weight="strong"
              className="px-[var(--space-standard)] pb-[var(--space-compact)]"
            >
              {group.title}
            </Typography>
            <Stack gap="none">
              {group.items.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={currentId === item.id ? "page" : undefined}
                  title={item.description}
                  variant="standalone"
                  className={
                    "flex min-h-11 min-w-0 items-center gap-[var(--space-standard)] px-[var(--space-standard)] py-[var(--space-compact)] hover:bg-muted hover:no-underline " +
                    (currentId === item.id ? "bg-muted text-primary" : "")
                  }
                >
                  <span aria-hidden="true" className="shrink-0 text-primary">
                    {item.icon}
                  </span>
                  <Typography
                    weight={currentId === item.id ? "strong" : "normal"}
                    tone="inherit"
                    className="min-w-0 flex-1"
                  >
                    {item.label}
                  </Typography>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
                </Link>
              ))}
            </Stack>
          </section>
        ))}
        {!visible.length && (
          <Typography as="p" role="status" tone="muted" className="p-[var(--space-standard)]">
            {emptyMessage}
          </Typography>
        )}
      </div>
    </nav>
  );
  return (
    <div className="grid min-w-0 items-start gap-[var(--space-relaxed)] lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
      {navigation}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** A token-driven, decorative preference preview. */
export function AccountAppearancePreview({
  theme = "light",
  density = "standard",
}: {
  theme?: "light" | "dark" | "system";
  density?: "standard" | "compact" | "comfortable";
}) {
  return (
    <div aria-hidden="true" data-theme={theme} data-density={density} className="border bg-background text-foreground">
      <div className="h-4 bg-primary" />
      <div className="flex">
        <div className="w-1/4 border-e bg-muted" />
        <Stack gap={density === "compact" ? "compact" : "standard"} className="flex-1 p-[var(--space-compact)]">
          <div className="h-5 border bg-card" />
          <div className="h-5 border bg-card" />
        </Stack>
      </div>
    </div>
  );
}
