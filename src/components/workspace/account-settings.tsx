import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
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
      {overviewHref && <Link href={overviewHref}>Account overview</Link>}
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
    <section aria-label="Account identity" className="flex min-w-0 flex-wrap items-center gap-4 border border-border bg-card p-5 sm:p-6">
      <Avatar name={name} photoSrc={photoSrc} size="profile" />
      <div className="min-w-0 flex-1">
        <Typography as="h2" variant="section">{name}</Typography>
        <Typography as="p" tone="muted">{detail}</Typography>
        {email && <Typography as="p" variant="caption" tone="muted">{email}</Typography>}
      </div>
      <Link href={profileHref} variant="standalone">{profileLabel}</Link>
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
}: {
  groups: readonly AccountSettingsGroup[];
  emptyMessage: string;
}) {
  const visible = groups.filter((group) => group.items.length > 0);
  if (!visible.length) return <Typography as="p" role="status" tone="muted">{emptyMessage}</Typography>;
  return (
    <Grid columns={2} align="start">
      {visible.map((group) => (
        <section key={group.title} className="min-w-0 border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <Typography as="h2" variant="section">{group.title}</Typography>
            <Typography as="p" tone="muted" variant="caption">{group.description}</Typography>
          </div>
          <Stack gap="none" className="divide-y divide-border">
            {group.items.map((item) => (
              <Link key={item.id} href={item.href} variant="standalone"
                className="flex min-h-14 min-w-0 items-center gap-3 px-5 py-3 hover:bg-muted hover:no-underline">
                <span aria-hidden="true" className="shrink-0 text-primary">{item.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.label}</span>
                  <span className="block text-xs font-normal leading-5 text-muted-foreground">{item.description}</span>
                </span>
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
              </Link>
            ))}
          </Stack>
        </section>
      ))}
    </Grid>
  );
}

/** Token-driven preview of the appearance preference, without changing the surrounding page. */
export function AccountAppearancePreview({ theme = "light", density = "standard" }: {
  theme?: "light" | "dark" | "system";
  density?: "standard" | "compact";
}) {
  return (
    <div aria-hidden="true" data-theme={theme} data-density={density}
      className="overflow-hidden border border-border bg-background text-foreground">
      <div className="flex h-5 items-center gap-1.5 border-b border-border bg-card px-2">
        <span className="size-2 bg-primary" />
        <span className="h-1.5 w-12 bg-muted-foreground/60" />
      </div>
      <div className="grid grid-cols-[1fr_3fr]">
        <div className="space-y-2 border-e border-border bg-card p-2">
          {[0,1,2].map((id) => <div key={id} className="h-1.5 bg-muted-foreground/40" />)}
        </div>
        <Stack gap={density === "compact" ? "compact" : "standard"} className="p-2">
          <div className="h-2 w-3/5 bg-foreground/60" />
          <Grid columns={2} gap="compact">
            <Surface tone="panel" padding="compact"><div className="h-2 bg-primary/70" /></Surface>
            <Surface tone="panel" padding="compact"><div className="h-2 bg-muted-foreground/40" /></Surface>
          </Grid>
        </Stack>
      </div>
    </div>
  );
}
