import { type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Stack } from "../ui/layout";
import { cardFooterClass, cardSpacing, cardSurfaceClass } from "./card-foundation";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { CardCollection, RecordAttribution } from "./record-layout";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { MediaImage } from "./media-image";

export type AchievementKind = "digital_badge" | "completion_certificate";
export type AchievementMotif = "finance" | "technology" | "community" | "learning";
export type CredentialCardRecord = {
  id: string;
  title: string;
  kind?: AchievementKind;
  motif?: AchievementMotif;
  period: string;
  detail?: string;
  result?: string;
  issuer?: string;
  issuerHref?: string;
  issuerImageSrc?: string;
  artworkSrc?: string;
  status?: { label: string; tone: StatusTone };
  openAllowed?: boolean;
};

// Motif colors are canonical theme-invariant tokens (artwork), referenced rather than defined here.
const motifPalette = (motif: string) => ({
  base: `var(--credential-${motif}-base)`,
  shade: `var(--credential-${motif}-shade)`,
  ink: `var(--credential-${motif}-ink)`,
  paper: `var(--credential-${motif}-paper)`,
});
const palettes = {
  finance: motifPalette("finance"),
  technology: motifPalette("technology"),
  community: motifPalette("community"),
  learning: motifPalette("learning"),
} as const;

/** Decorative recognition artwork, not a verification seal. The title, issuer and validity are separately exposed as text. */
export function CredentialArtwork({
  kind = "completion_certificate",
  motif = "learning",
  imageSrc,
  size = "card",
}: {
  kind?: AchievementKind;
  motif?: AchievementMotif;
  imageSrc?: string;
  size?: "compact" | "card" | "record" | "hero";
}) {
  const palette = palettes[motif] ?? palettes.learning;
  const sizing =
    size === "compact"
      ? "size-16"
      : size === "hero"
        ? "h-48 w-full max-w-72"
        : size === "record"
          ? "size-28"
          : "h-32 w-full max-w-48";
  const symbol =
    motif === "finance" ? (
      <g fill="none" stroke={palette.ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M49 94h62M56 87V68h10v19M75 87V57h10v30M94 87V44h10v43M56 57l24-16 12 3 13-15" />
      </g>
    ) : motif === "technology" ? (
      <g fill="none" stroke={palette.ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="51" y="43" width="58" height="40" rx="5" />
        <path d="M44 91h72M70 56l-9 7 9 7M90 56l9 7-9 7M83 52l-6 22" />
      </g>
    ) : motif === "community" ? (
      <g fill="none" stroke={palette.ink} strokeWidth="3.5" strokeLinecap="round">
        <circle cx="80" cy="49" r="11" />
        <circle cx="55" cy="61" r="8" />
        <circle cx="105" cy="61" r="8" />
        <path d="M62 91v-7a18 18 0 0 1 36 0v7M42 89v-5a13 13 0 0 1 18-12M118 89v-5a13 13 0 0 0-18-12" />
      </g>
    ) : (
      <g fill="none" stroke={palette.ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M80 54c-11-9-22-11-34-8v36c14-3 25 0 34 8 9-8 20-11 34-8V46c-12-3-23-1-34 8v36M56 59l15 6M104 59l-15 6" />
      </g>
    );
  const artwork = (
    <svg viewBox="0 0 160 144" aria-hidden="true" focusable="false" className={sizing}>
      {kind === "digital_badge" ? (
        <>
          <path d="M55 108 48 139 67 130 80 139 92 112M105 108l7 31-19-9-13 9-12-27" fill={palette.shade} />
          <path d="M80 4 130 23 145 66 130 109 80 130 30 109 15 66 30 23Z" fill={palette.shade} />
          <path
            d="M80 10 125 28 138 66 125 104 80 123 35 104 22 66 35 28Z"
            fill={palette.base}
            stroke={palette.ink}
            strokeWidth="2"
          />
          <circle cx="80" cy="66" r="47" fill="none" stroke={palette.ink} strokeWidth="1" opacity=".7" />
          <path
            d="M40 27h12M108 27h12M40 105h12M108 105h12"
            stroke={palette.ink}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {symbol}
          <path d="M65 104h30" stroke={palette.ink} strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect
            x="11"
            y="16"
            width="138"
            height="108"
            rx="3"
            fill={palette.paper}
            stroke={palette.shade}
            strokeWidth="2"
          />
          <rect x="17" y="22" width="126" height="96" fill="none" stroke={palette.base} />
          <path d="M26 31h108M26 109h108" stroke={palette.base} strokeWidth="2" />
          <circle cx="80" cy="64" r="31" fill={palette.base} />
          <g transform="translate(24 17) scale(.7)">{symbol}</g>
          <path d="M48 98h64M57 104h46" stroke={palette.base} opacity=".65" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
  return imageSrc ? <MediaImage src={imageSrc} alt="" fit="contain" fallback={artwork} className={sizing} /> : artwork;
}

export function CredentialCard({
  record,
  href,
  onOpen,
  presentation = "compact",
  headingLevel = "h3",
}: {
  record: CredentialCardRecord;
  href?: string;
  onOpen?: () => void;
  presentation?: "compact" | "featured";
  headingLevel?: "h3" | "h4";
}) {
  const kind = record.kind ?? "completion_certificate";
  const kindLabel = kind === "digital_badge" ? "Digital badge" : "Certificate";
  const credentialHref = record.openAllowed ? href : undefined;
  const canOpen = record.openAllowed && !href && onOpen;
  // Issuance is implicit in the earned collection; keep exceptional states explicit.
  const visibleStatus =
    record.status && !["Confirmed", "Issued"].includes(record.status.label) ? record.status : undefined;
  return (
    <article
      data-credential-card={presentation}
      data-card-size={presentation === "featured" ? "md" : "sm"}
      data-card-orientation={presentation === "featured" ? "vertical" : "horizontal"}
      data-credential-navigation={credentialHref ? "card" : undefined}
      className={cn(
        cardSurfaceClass(credentialHref || canOpen ? "interactive" : "static"),
        "flex h-full w-full",
        cardSpacing[presentation === "featured" ? "md" : "sm"],
        presentation === "featured" ? "flex-col" : "items-start",
        credentialHref && "relative isolate hover:border-primary focus-within:border-primary",
      )}
    >
      <div
        data-credential-artwork=""
        className={presentation === "featured" ? "flex justify-center bg-muted/30 py-4" : "shrink-0"}
      >
        <CredentialArtwork
          kind={kind}
          motif={record.motif}
          imageSrc={record.artworkSrc}
          size={presentation === "featured" ? "card" : "compact"}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <Stack gap="compact" className="flex-1">
          <div className="min-w-0">
            <Typography as={headingLevel} variant={presentation === "featured" ? "subheading" : "body"} weight="strong">
              {credentialHref ? (
                <Link
                  variant="entity"
                  href={credentialHref}
                  className="after:absolute after:inset-0 after:z-10 after:content-['']"
                >
                  {record.title}
                </Link>
              ) : (
                record.title
              )}
            </Typography>
            {record.issuer && (
              <Typography
                as="p"
                variant="caption"
                tone="muted"
                className={credentialHref && record.issuerHref ? "relative z-20 w-fit" : undefined}
              >
                <RecordAttribution name={record.issuer} href={record.issuerHref} imageSrc={record.issuerImageSrc} />
              </Typography>
            )}
          </div>
          <Typography as="p" variant="caption" tone="muted">
            {kindLabel} · {record.period}
          </Typography>
          {record.detail &&
            !["Skill badge", "Digital badge", "Certificate", "Certificate of completion"].includes(record.detail) && (
              <Typography as="p" variant="caption">
                {record.detail}
              </Typography>
            )}
          {record.result && (
            <Typography as="p" variant="caption">
              {record.result}
            </Typography>
          )}
          {visibleStatus && (
            <div>
              <StatusBadge tone={visibleStatus.tone}>{visibleStatus.label}</StatusBadge>
            </div>
          )}
        </Stack>
        {canOpen && (
          <div className={cardFooterClass} data-card-footer="">
            <Button size="sm" variant="outline" onClick={onOpen}>
              View credential
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}

/** Display issued recognition directly. Historical/revoked records remain visible and explicitly labelled. */
export function CredentialCollection({
  records,
  recordHref,
  onOpen,
  empty,
}: {
  records: readonly CredentialCardRecord[];
  recordHref?: (id: string) => string | undefined;
  onOpen?: (id: string) => void;
  empty?: ReactNode;
}) {
  if (!records.length)
    return (
      <>
        {empty ?? (
          <EmptyState
            kind="first-use"
            title="No badges or certificates yet"
            description="Issued learning achievements will appear here."
          />
        )}
      </>
    );
  const ordered = [...records].sort(
    (a, b) =>
      Number(b.status?.label === "Confirmed" || b.status?.label === "Issued") -
        Number(a.status?.label === "Confirmed" || a.status?.label === "Issued") ||
      Number(b.kind === "digital_badge") - Number(a.kind === "digital_badge"),
  );
  return (
    <Stack gap="standard">
      <CardCollection size="sm" label="Badges and certificates">
        {ordered.map((record) => (
          <CredentialCard
            key={record.id}
            record={record}
            href={recordHref?.(record.id)}
            onOpen={onOpen ? () => onOpen(record.id) : undefined}
          />
        ))}
      </CardCollection>
    </Stack>
  );
}
