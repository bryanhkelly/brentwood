import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { Avatar } from "./workspace-panel";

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
    <section
      aria-label="Account identity"
      className="flex min-w-0 flex-wrap items-center gap-3 border border-border bg-card p-4"
    >
      <Avatar name={name} photoSrc={photoSrc} />
      <div className="min-w-0 flex-1">
        <Typography as="h2" variant="subheading">
          {name}
        </Typography>
        <Typography as="p" tone="muted">
          {detail}
        </Typography>
        {email && (
          <Typography as="p" variant="caption" tone="muted">
            {email}
          </Typography>
        )}
      </div>
      <Link href={profileHref} variant="standalone">
        {profileLabel}
      </Link>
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
  const navigation = (
    <nav aria-label="Settings categories" className="min-w-0 border border-border bg-card">
      {search && <div className="border-b border-border p-3">{search}</div>}
      <div className="max-h-80 divide-y divide-border overflow-y-auto lg:max-h-none lg:overflow-visible">
        {visible.map((group) => (
          <section key={group.title} className="min-w-0 px-3 py-3">
            <Typography as="h2" variant="caption" tone="muted" className="px-3 pb-2 font-semibold">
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
                    "flex min-h-11 min-w-0 items-center gap-3 px-3 py-2 text-sm hover:bg-muted hover:no-underline " +
                    (currentId === item.id ? "bg-muted font-semibold text-primary" : "")
                  }
                >
                  <span aria-hidden="true" className="shrink-0 text-primary">
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1 break-words">{item.label}</span>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
                </Link>
              ))}
            </Stack>
          </section>
        ))}
        {!visible.length && (
          <Typography as="p" role="status" tone="muted" className="p-4">
            {emptyMessage}
          </Typography>
        )}
      </div>
    </nav>
  );
  if (!children) return navigation;
  return (
    <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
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
        <Stack gap={density === "compact" ? "compact" : "standard"} className="flex-1 p-2">
          <div className="h-5 border bg-card" />
          <div className="h-5 border bg-card" />
        </Stack>
      </div>
    </div>
  );
}
