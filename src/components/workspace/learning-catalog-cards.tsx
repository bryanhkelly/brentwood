import type { ComponentProps, ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { Tooltip } from "../ui/tooltip";
import { Typography } from "../ui/typography";
import { EntityCard, RecordAttribution } from "./record-layout";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";

/** A lifecycle, access or admission state the caller has already resolved, such as Published or Licensed. */
export type LearningCatalogStatus = { label: string; tone?: StatusTone };

/** The organization that authors, publishes, supplies or provides the record. */
export type LearningCatalogProvider = { name: string; href?: string; imageSrc?: string };

/** Optional save and share commands. The caller owns saved state, persistence and the share dialog. */
export type LearningCatalogCommands = {
  saved?: boolean;
  onToggleSaved?: () => void;
  onShare?: () => void;
};

type LearningCatalogCardBase = LearningCatalogCommands & {
  title: string;
  /**
   * Record destination. The title and the primary action both open it. Without one, as when the viewer
   * has no page for the record, the title is plain text and there is no default action.
   */
  href?: string;
  provider?: LearningCatalogProvider;
  status?: LearningCatalogStatus;
  /** Two lines at most; longer text truncates so every card keeps one size. */
  description?: string;
  /** Logo or artwork for the leading tile. Cards never grow a media band. */
  imageSrc?: string;
  /** Overrides the default primary action label. */
  actionLabel?: string;
  /** Replaces the default outline link, for example with a caller-owned command. */
  actions?: ReactNode;
  /** Replaces the built-in save and share buttons with caller-owned secondary commands. */
  commands?: ReactNode;
  /** One short caller-supplied note in the footer, such as why the item is recommended. */
  note?: string;
  headingLevel?: "h2" | "h3" | "h4";
};

/** Detail line count. Every card reserves the same lines, so a missing value leaves a blank line. */
const detailLines = 4;

function joinLine(parts: readonly (string | number | undefined | null | false)[]) {
  return parts.filter((part) => part !== undefined && part !== null && part !== false && part !== "").join(" · ");
}

/** The price ends its line in strong weight, as on Discover. */
function pricedLine(prefix: string | undefined, price: string | undefined): ReactNode {
  if (!price) return prefix || undefined;
  return (
    <>
      {prefix && prefix + " · "}
      <strong>{price}</strong>
    </>
  );
}

function plural(count: number | undefined, one: string, many: string) {
  return count === undefined ? undefined : count === 1 ? `1 ${one}` : `${count} ${many}`;
}

function CatalogCommands({
  title,
  noun,
  saved,
  onToggleSaved,
  onShare,
}: LearningCatalogCommands & { title: string; noun: string }) {
  if (!onToggleSaved && !onShare) return undefined;
  const saveLabel = saved ? `Remove saved ${noun}` : "Save for later";
  const shareLabel = `Share ${noun}`;
  return (
    <Inline gap="none" wrap={false}>
      {onToggleSaved && (
        <Tooltip content={saveLabel} describe={false}>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${saveLabel}: ${title}`}
            aria-pressed={!!saved}
            onClick={onToggleSaved}
          >
            <ProductIcon name={saved ? "favorited" : "favorite"} />
          </Button>
        </Tooltip>
      )}
      {onShare && (
        <Tooltip content={shareLabel} describe={false}>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${shareLabel}: ${title}`}
            aria-haspopup="dialog"
            onClick={onShare}
          >
            <ProductIcon name="share" />
          </Button>
        </Tooltip>
      )}
    </Inline>
  );
}

/**
 * Shared Discover anatomy over EntityCard: leading tile, two-line title, one-line provider, status, a
 * two-line description, one muted line and three plain lines, then save, share and an outline action.
 */
function learningCatalogCardProps({
  icon,
  noun,
  defaultActionLabel,
  lines,
  ...props
}: LearningCatalogCardBase & {
  icon: ProductIconName;
  noun: string;
  defaultActionLabel: string;
  /** Muted first line, then plain lines. Exactly `detailLines` slots are rendered. */
  lines: readonly ReactNode[];
}): ComponentProps<typeof EntityCard> {
  const actionLabel = props.actionLabel ?? defaultActionLabel;
  const slots = Array.from({ length: detailLines }, (_, index) => lines[index]);
  return {
    orientation: "vertical",
    size: "md",
    uniform: true,
    headingLevel: props.headingLevel,
    title: props.title,
    href: props.href,
    openLabel: `${actionLabel} ${props.title}`,
    eyebrow: noun,
    subtitle: props.provider && <RecordAttribution {...props.provider} />,
    leading: (
      <Avatar name={props.title} photoSrc={props.imageSrc} photoFit="contain" shape="square" fallbackIcon={icon} />
    ),
    status: props.status && <StatusBadge tone={props.status.tone ?? "info"}>{props.status.label}</StatusBadge>,
    meta: props.note,
    headerActions: props.commands ?? (
      <CatalogCommands
        title={props.title}
        noun={noun.toLowerCase()}
        saved={props.saved}
        onToggleSaved={props.onToggleSaved}
        onShare={props.onShare}
      />
    ),
    actions:
      props.actions ??
      (props.href ? (
        <Button variant="outline" asChild>
          <Link href={props.href}>
            {actionLabel}
            <span className="sr-only"> {props.title}</span>
          </Link>
        </Button>
      ) : undefined),
    children: (
      <Stack gap="compact">
        <Typography as="p" variant="caption" data-card-clamp="2">
          {props.description}
        </Typography>
        {slots.map((line, index) => (
          <Typography
            as="p"
            variant="caption"
            tone={index === 0 ? "muted" : "default"}
            data-card-clamp="1"
            aria-hidden={line ? undefined : true}
            key={index}
          >
            {line}
          </Typography>
        ))}
      </Stack>
    ),
  };
}

export type CurriculumCardProps = LearningCatalogCardBase & {
  /** Course or curriculum code, shown first on the muted line. */
  code?: string | null;
  /** Latest or published revision number. */
  revision?: number | null;
  unitCount?: number;
  /** What `unitCount` counts; defaults to units. */
  unitNoun?: { one: string; many: string };
  /** Subject, grade band or audience, for example "Grades 6–8 · Mathematics". */
  subject?: string;
  /** Caller-formatted price or license terms, for example "Free" or "USD 120 per class". */
  price?: string;
  /** Caller-formatted recency or license term, for example "Updated Dec 18, 2026". */
  updated?: string;
};

/**
 * Curriculum in the Discover card anatomy, for an organization's own curriculum and marketplace listings
 * alike. The caller resolves state, price, license and destination.
 */
export function CurriculumCard({
  code,
  revision,
  unitCount,
  unitNoun = { one: "unit", many: "units" },
  subject,
  price,
  updated,
  ...props
}: CurriculumCardProps) {
  return (
    <EntityCard
      {...learningCatalogCardProps({
        ...props,
        icon: "document",
        noun: "Curriculum",
        defaultActionLabel: "View curriculum",
        lines: [
          joinLine([code, revision != null && `Version ${revision}`, plural(unitCount, unitNoun.one, unitNoun.many)]),
          pricedLine(subject, price),
          updated,
        ],
      })}
    />
  );
}

export type ProgramCardProps = LearningCatalogCardBase & {
  /** Credential, pathway or program kind, for example "Certificate · Noncredit". */
  kind?: string;
  offeringCount?: number;
  classCount?: number;
  /** Caller-formatted delivery, for example "Hybrid" or "In person". */
  delivery?: string;
  price?: string;
  /** Where the program runs, for example a site or "Online". */
  location?: string;
};

/** Program in the Discover card anatomy. Counts, publication state and destination are caller-owned. */
export function ProgramCard({
  kind,
  offeringCount,
  classCount,
  delivery,
  price,
  location,
  ...props
}: ProgramCardProps) {
  return (
    <EntityCard
      {...learningCatalogCardProps({
        ...props,
        icon: "program",
        noun: "Program",
        defaultActionLabel: "View program",
        lines: [
          joinLine([kind, plural(offeringCount, "offering", "offerings"), plural(classCount, "class", "classes")]),
          pricedLine(delivery, price),
          location,
        ],
      })}
    />
  );
}

export type OpportunityCardProps = LearningCatalogCardBase & {
  /** Caller-formatted schedule; omit to say the schedule is not published. */
  schedule?: string;
  delivery?: string;
  price?: string;
  /** Site, venue or "Online". */
  location?: ReactNode;
  /** Facilitators or faculty, already authorized for public display. */
  people?: readonly { name: string; href?: string }[];
};

/**
 * A class or other learning opportunity as Discover shows it. Admission, eligibility and enrollment are
 * resolved by the caller and arrive as `status`; showing the card never implies enrollment.
 */
export function OpportunityCard({ schedule, delivery, price, location, people, ...props }: OpportunityCardProps) {
  return (
    <EntityCard
      {...learningCatalogCardProps({
        ...props,
        icon: "class",
        noun: "Opportunity",
        defaultActionLabel: "View opportunity",
        lines: [
          schedule ?? "Schedule not published",
          pricedLine(delivery, price),
          location,
          people?.length
            ? people.map((person, index) => (
                <span key={index}>
                  {index > 0 && ", "}
                  {person.href ? <Link href={person.href}>{person.name}</Link> : person.name}
                </span>
              ))
            : undefined,
        ],
      })}
    />
  );
}
