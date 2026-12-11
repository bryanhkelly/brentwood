import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { useBrentwood } from "../ui/provider";
import { Tooltip } from "../ui/tooltip";
import { Typography } from "../ui/typography";
import type { ContentTab } from "./content-tabs";
import { DashboardPanel } from "./dashboard-layout";
import { HeaderNavigation, identityFallbackIcon, type RecordIdentityKind } from "./header-foundation";
import { RailLayout } from "./rail-layout";
import { EntityCard, RecordFacts, RecordHeader, type RecordFact } from "./record-layout";
import { TabList, tabId, tabPanelId } from "./tab-list";
import { Avatar } from "./workspace-panel";
import { RecordList, RecordRow } from "./record-list";

/** A command the caller performs, or a destination. */
export type ProfileCommand = { label: string } & (
  { href: string; onSelect?: never } | { onSelect: () => void; href?: never }
);

/** Where "View all" leads: another tab of this profile, or a destination. */
export type ProfileMore = { tabId: string; href?: never } | { href: string; tabId?: never };

/** Content for the overview. Order, layout and styles are fixed; a section without content is left out. */
export type ProfileOverview = {
  about: {
    title: string;
    text: ReactNode;
    media?: { imageSrc: string; alt?: string; caption?: string; focalPoint?: { x: number; y: number } };
  };
  highlights?: { title: string; items: readonly string[] };
  list?: {
    title: string;
    /** `lead` is a short date, time, position or type that orders or classifies the row. */
    items: readonly { id: string; lead: string; title: string; detail?: string; href?: string }[];
    more?: ProfileMore;
  };
  offerings?: {
    title: string;
    items: readonly {
      id: string;
      title: string;
      description: string;
      imageSrc?: string;
      meta?: string;
      href?: string;
    }[];
    more?: ProfileMore;
  };
  people?: {
    title: string;
    items: readonly { id: string; name: string; role: string; imageSrc?: string; href?: string }[];
    more?: ProfileMore;
  };
};

export type ProfileDetails = {
  title: string;
  /** A short fact that belongs beside the title, such as the price. */
  note?: string;
  facts: readonly RecordFact[];
  action?: ProfileCommand & { icon?: ProductIconName };
};

export type ProfileRelated = {
  title: string;
  subtitle: string;
  description?: string;
  href?: string;
  identity: { kind: RecordIdentityKind; imageSrc?: string };
};

export type ProfileLayoutProps = {
  title: string;
  titleId?: string;
  subtitle?: ReactNode;
  /** The organization or person responsible for this entity. */
  attribution?: ReactNode;
  identity: { kind: RecordIdentityKind; imageSrc?: string };
  cover?: { imageSrc: string; fit?: "cover" | "contain"; focalPoint?: { x: number; y: number } };
  breadcrumbs?: ReactNode;
  /** The one primary command. Follow and share always follow it as icon buttons. */
  primaryAction?: ProfileCommand;
  /** Supply only when the viewer may follow this entity. */
  follow?: { following: boolean; onFollowingChange: (following: boolean) => void };
  onShare?: () => void;
  overview: ProfileOverview;
  /** Tabs after Overview. */
  tabs?: readonly ContentTab[];
  selectedTab?: string;
  onTabChange?: (id: string) => void;
  details: ProfileDetails;
  related?: ProfileRelated;
  /** Additional viewer-specific panels, after the standard ones. */
  supporting?: ReactNode;
};

const OVERVIEW = "overview";
/** Portraits keep the face when a square photo fills a wide card. */
const PORTRAIT = { x: 50, y: 12 };

/** Open profile section: a heading and an optional "View all" on the page, without an enclosing box. */
export function ProfileSection({
  title,
  href,
  onViewAll,
  children,
}: {
  title: string;
  children: ReactNode;
} & ({ href?: string; onViewAll?: never } | { onViewAll?: () => void; href?: never })) {
  const { strings } = useBrentwood();
  const titleId = useId();
  const label = (
    <>
      {strings.profile.viewAll}
      <span className="sr-only"> {title}</span>
    </>
  );
  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <div className="mb-[var(--space-standard)] flex min-w-0 flex-wrap items-center justify-between gap-x-[var(--space-standard)] gap-y-[var(--space-compact)]">
        <Typography as="h2" id={titleId} variant="section" className="min-w-0 wrap-break-word">
          {title}
        </Typography>
        {(href || onViewAll) && (
          <span className="inline-flex shrink-0 items-center gap-1 text-sm text-primary">
            {href ? (
              <Link variant="standalone" href={href} className="text-primary">
                {label}
              </Link>
            ) : (
              <button
                type="button"
                onClick={onViewAll}
                className="min-h-6 font-semibold underline-offset-4 hover:underline v7-focus-unbordered"
              >
                {label}
              </button>
            )}
            <ProductIcon name="forward" />
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

/** Primary command, follow and share. `data-profile-control` pairs each control with its copy in the pinned bar. */
function ProfileActions({
  title,
  primaryAction,
  follow,
  onShare,
}: Pick<ProfileLayoutProps, "title" | "primaryAction" | "follow" | "onShare">) {
  const { strings } = useBrentwood();
  return (
    <div className="flex shrink-0 items-center gap-[var(--space-compact)]">
      {primaryAction &&
        (primaryAction.href !== undefined ? (
          <Button asChild data-profile-control="primary">
            <a href={primaryAction.href}>{primaryAction.label}</a>
          </Button>
        ) : (
          <Button data-profile-control="primary" onClick={primaryAction.onSelect}>
            {primaryAction.label}
          </Button>
        ))}
      {follow && (
        <Tooltip content={follow.following ? strings.profile.following : strings.profile.follow} describe={false}>
          <Button
            variant="outline"
            size="icon"
            data-profile-control="follow"
            aria-pressed={follow.following}
            aria-label={strings.profile.followEntity(title)}
            onClick={() => follow.onFollowingChange(!follow.following)}
          >
            <ProductIcon name={follow.following ? "check" : "add"} />
          </Button>
        </Tooltip>
      )}
      {onShare && (
        <Tooltip content={strings.profile.share} describe={false}>
          <Button
            variant="outline"
            size="icon"
            data-profile-control="share"
            aria-label={strings.profile.shareEntity(title)}
            onClick={onShare}
          >
            <ProductIcon name="share" />
          </Button>
        </Tooltip>
      )}
    </div>
  );
}

function Overview({ overview, onTabChange }: { overview: ProfileOverview; onTabChange: (id: string) => void }) {
  const { strings } = useBrentwood();
  const { about, highlights, list, offerings, people } = overview;
  const more = (target?: ProfileMore) => {
    if (!target) return {};
    const tab = target.tabId;
    return tab === undefined ? { href: target.href } : { onViewAll: () => onTabChange(tab) };
  };
  const focal = about.media?.focalPoint;
  const text = (
    <Typography as="div" variant="reading" className="max-w-prose wrap-break-word">
      {about.text}
    </Typography>
  );
  return (
    <div className="grid min-w-0 gap-[var(--space-section)]">
      <ProfileSection title={about.title}>
        {about.media ? (
          <Grid columns={2} gap="relaxed">
            {text}
            <figure className="min-w-0">
              <img
                src={about.media.imageSrc}
                alt={about.media.alt ?? ""}
                style={focal && { objectPosition: `${focal.x}% ${focal.y}%` }}
                className="block aspect-video w-full border border-border bg-muted object-cover"
              />
              {about.media.caption && (
                <figcaption className="mt-[var(--space-compact)]">
                  <Typography variant="caption" tone="muted">
                    {about.media.caption}
                  </Typography>
                </figcaption>
              )}
            </figure>
          </Grid>
        ) : (
          text
        )}
      </ProfileSection>
      {!!highlights?.items.length && (
        <ProfileSection title={highlights.title}>
          <ul className="grid gap-[var(--space-standard)] border border-border bg-card p-[var(--space-standard)] sm:grid-cols-2">
            {highlights.items.map((item) => (
              <li key={item} className="flex min-w-0 items-start gap-[var(--space-compact)]">
                <span className="mt-0.5 shrink-0 text-primary">
                  <ProductIcon name="check" />
                </span>
                <Typography className="min-w-0 wrap-break-word">{item}</Typography>
              </li>
            ))}
          </ul>
        </ProfileSection>
      )}
      {!!list?.items.length && (
        <ProfileSection title={list.title} {...more(list.more)}>
          <RecordList>
            {list.items.map((item) => (
              <RecordRow key={item.id} lead={item.lead} title={item.title} href={item.href} detail={item.detail} />
            ))}
          </RecordList>
        </ProfileSection>
      )}
      {!!offerings?.items.length && (
        <ProfileSection title={offerings.title} {...more(offerings.more)}>
          <Grid
            columns={2}
            mobilePaging={offerings.items.length > 1 ? strings.profile.sectionCards(offerings.title) : undefined}
          >
            {offerings.items.map((item) => (
              <EntityCard
                key={item.id}
                title={item.title}
                href={item.href}
                coverImageSrc={item.imageSrc}
                coverFallback={offerings.items.some((other) => other.imageSrc) && <ProductIcon name="class" />}
                meta={item.meta}
              >
                {item.description}
              </EntityCard>
            ))}
          </Grid>
        </ProfileSection>
      )}
      {!!people?.items.length && (
        <ProfileSection title={people.title} {...more(people.more)}>
          <Grid
            columns={3}
            mobilePaging={people.items.length > 1 ? strings.profile.sectionCards(people.title) : undefined}
          >
            {people.items.map((person) => (
              <EntityCard
                key={person.id}
                title={person.name}
                subtitle={person.role}
                href={person.href}
                coverImageSrc={person.imageSrc}
                coverFocalPoint={PORTRAIT}
                coverFallback={people.items.some((other) => other.imageSrc) && <ProductIcon name="people" />}
              />
            ))}
          </Grid>
        </ProfileSection>
      )}
    </div>
  );
}

/**
 * Public profile of an institution, site, course, teacher or event.
 *
 * Every profile has the same header, actions, section order and supporting column; callers supply
 * authorized content only. When the header commands scroll out of view, a pinned bar repeats the
 * name, tabs and commands. The bar is a copy: the header keeps its controls, and focus returns to
 * the matching header control when the bar leaves.
 */
export function ProfileLayout({
  title,
  titleId,
  subtitle,
  attribution,
  identity,
  cover,
  breadcrumbs,
  primaryAction,
  follow,
  onShare,
  overview,
  tabs = [],
  selectedTab = OVERVIEW,
  onTabChange,
  details,
  related,
  supporting,
}: ProfileLayoutProps) {
  const { strings } = useBrentwood();
  const prefix = useId();
  const header = useRef<HTMLDivElement>(null);
  const commands = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const focusPanel = useRef(false);
  const [pinned, setPinned] = useState(false);
  const changeTab = tabs.length > 0 ? onTabChange : undefined;
  const hasActions = !!(primaryAction || follow || onShare);
  const sections: ContentTab[] = [
    {
      id: OVERVIEW,
      label: strings.profile.overview,
      content: (
        <Overview
          overview={overview}
          onTabChange={(id) => {
            focusPanel.current = true;
            changeTab?.(id);
          }}
        />
      ),
    },
    ...(changeTab ? tabs : []),
  ];
  const active = Math.max(
    0,
    sections.findIndex((tab) => tab.id === selectedTab),
  );

  useEffect(() => {
    if (!hasActions) return;
    function measure() {
      const row = commands.current;
      const anchor = bar.current;
      if (!row || !anchor) return;
      const away = row.getBoundingClientRect().bottom < stickyTop(anchor);
      const focused = document.activeElement;
      if (!away && focused instanceof HTMLElement && anchor.contains(focused)) {
        const control = focused.dataset.profileControl;
        header.current
          ?.querySelector<HTMLElement>(
            control ? `[data-profile-control="${control}"]` : '[role="tab"][aria-selected="true"]',
          )
          ?.focus({ preventScroll: true });
      }
      setPinned(away);
    }
    measure();
    // Capture also hears a scrolling ancestor, whose scroll events do not bubble.
    document.addEventListener("scroll", measure, { passive: true, capture: true });
    window.addEventListener("resize", measure);
    return () => {
      document.removeEventListener("scroll", measure, { capture: true });
      window.removeEventListener("resize", measure);
    };
  }, [hasActions]);

  // A newly selected section starts in view below the pinned bar, not partway down.
  const shown = useRef(active);
  useEffect(() => {
    if (shown.current === active) return;
    shown.current = active;
    const panel = panels.current?.children[active];
    const anchor = bar.current;
    if (!(panel instanceof HTMLElement) || !anchor) return;
    if (focusPanel.current) panel.focus({ preventScroll: true });
    focusPanel.current = false;
    const edge = stickyTop(anchor) + (anchor.firstElementChild?.getBoundingClientRect().height ?? 0);
    if (panel.getBoundingClientRect().top >= edge) return;
    panel.style.scrollMarginTop = edge + "px";
    panel.scrollIntoView({ block: "start", behavior: "instant" });
  }, [active]);

  const actions = <ProfileActions title={title} primaryAction={primaryAction} follow={follow} onShare={onShare} />;
  return (
    <div className="min-w-0">
      <div
        ref={bar}
        className="@container/profile-bar sticky top-0 z-10 h-0 lg:top-[var(--product-header-height,0px)] print:hidden"
      >
        {pinned && (
          <div
            role="group"
            aria-label={strings.profile.pinnedActions(title)}
            data-pinned-header=""
            className="absolute inset-x-[calc(-1*var(--page-gutter))] flex min-w-0 items-center gap-[var(--space-standard)] border-b border-border bg-card px-[var(--page-gutter)] py-[var(--space-compact)] v7-elevation-floating"
          >
            <div aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-[var(--space-standard)]">
              <div className="hidden shrink-0 @xl/profile-bar:block">
                <Avatar
                  name={title}
                  photoSrc={identity.imageSrc}
                  shape={identity.kind === "person" ? "circle" : "square"}
                  photoFit={identity.kind === "organization" || identity.kind === "site" ? "contain" : "cover"}
                  fallbackIcon={identityFallbackIcon(identity.kind)}
                />
              </div>
              <Typography variant="label" weight="strong" className="line-clamp-2 min-w-0 wrap-break-word">
                {title}
              </Typography>
            </div>
            {changeTab && (
              <TabList
                repeated
                tabs={sections}
                active={active}
                onChange={changeTab}
                label={strings.profile.sections}
                prefix={prefix}
                className="hidden max-w-[50%] @4xl/profile-bar:flex"
              />
            )}
            {actions}
          </div>
        )}
      </div>
      <HeaderNavigation>{breadcrumbs}</HeaderNavigation>
      <div ref={header}>
        <RecordHeader
          presentation="profile"
          title={title}
          titleId={titleId}
          subtitle={subtitle}
          status={attribution && <Typography as="div">{attribution}</Typography>}
          identity={identity}
          coverImageSrc={cover?.imageSrc}
          coverImageFit={cover?.fit}
          coverFocalPoint={cover?.focalPoint}
          actions={hasActions && <div ref={commands}>{actions}</div>}
          navigation={
            changeTab && (
              <TabList
                tabs={sections}
                active={active}
                onChange={changeTab}
                label={strings.profile.sections}
                prefix={prefix}
              />
            )
          }
        />
      </div>
      <div className="mt-[var(--space-relaxed)]">
        <RailLayout
          gap="relaxed"
          railLabel={strings.records.relatedContext}
          rail={
            <Stack>
              <DashboardPanel
                title={details.title}
                action={details.note && <Typography weight="strong">{details.note}</Typography>}
              >
                <Stack>
                  <RecordFacts columns={1} items={details.facts} />
                  {details.action && <DetailsAction {...details.action} />}
                </Stack>
              </DashboardPanel>
              {related && (
                <EntityCard
                  title={related.title}
                  subtitle={related.subtitle}
                  href={related.href}
                  headingLevel="h2"
                  leading={
                    <Avatar
                      name={related.title}
                      photoSrc={related.identity.imageSrc}
                      shape={related.identity.kind === "person" ? "circle" : "square"}
                      fallbackIcon={identityFallbackIcon(related.identity.kind)}
                    />
                  }
                >
                  {related.description}
                </EntityCard>
              )}
              {supporting}
            </Stack>
          }
        >
          <div ref={panels} className="min-w-0">
            {changeTab
              ? sections.map((tab, index) => (
                  <div
                    key={tab.id}
                    id={tabPanelId(prefix, index)}
                    role="tabpanel"
                    aria-labelledby={tabId(prefix, index)}
                    tabIndex={index === active ? 0 : -1}
                    hidden={index !== active}
                    className="min-w-0 v7-focus-unbordered"
                  >
                    {tab.content}
                  </div>
                ))
              : sections[0]!.content}
          </div>
        </RailLayout>
      </div>
    </div>
  );
}

/** Where the pinned bar comes to rest: below a sticky product header, otherwise the top of the view. */
function stickyTop(anchor: HTMLElement) {
  return Number.parseFloat(getComputedStyle(anchor).top) || 0;
}

function DetailsAction({ label, icon, href, onSelect }: NonNullable<ProfileDetails["action"]>) {
  const content = (
    <>
      {icon && <ProductIcon name={icon} />}
      {label}
    </>
  );
  return href !== undefined ? (
    <Button variant="outline" className="w-full" asChild>
      <a href={href}>{content}</a>
    </Button>
  ) : (
    <Button variant="outline" className="w-full" onClick={onSelect}>
      {content}
    </Button>
  );
}
