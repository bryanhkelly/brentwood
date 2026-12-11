import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { demoPortrait } from "../../src/reference/fixtures/example-record-images";
import {
  ActionFooter,
  Button,
  Checkbox,
  Field,
  Inline,
  Input,
  ImagePreview,
  Select,
  Link,
  Panel,
  PageFrame,
  RecordHeader,
  RecordLayout,
  RecordFacts,
  BackNavigation,
  ProductIcon,
  Modal,
  Surface,
  DashboardPanel,
  ProfileLayout,
  ProfileSection,
  Grid,
  PersonProfilePage,
  ProgramProfilePage,
  EmptyState,
  EntityCard,
  CardCollection,
  StatusBadge,
  RecordAttribution,
  RotatingDashboardBanner,
  NotFoundPage,
  Stack,
  Typography,
  Tooltip,
} from "@becomuna/brentwood";
import {
  learningRecommendationReason,
  learningSharePeople,
  publicLearningOffering,
  publicLearningPath,
  publicInstitution,
  publicInstitutionHref,
  publicLearningSite,
  publicLearningSiteHref,
  type DemoOffering,
  type EcosystemState,
  type LearningPreferenceSignals,
  publicInstitutions,
  type InstitutionFollow,
} from "./ecosystem-state";
import { publicLinkQrImage } from "./public-link-qr";
import {
  collectionOfferings,
  collectionSuggestions,
  collectionProgress,
  discoverCommunityEvents,
} from "./community-discovery";
import { communityEventPath, publicEventPath } from "./routes";
import {
  publicInstitutionAnnouncements,
  publicCommunityProfile,
  publicFaculty,
  publicFacultyHref,
  publicProgram,
  publicProgramHref,
  publicOfferingRelationships,
  publicOfferingEditorial,
  publicOfferingSearchText,
  relatedPublicOfferings,
} from "./public-community";
import { publicEvents } from "./event-state";
import {
  institutionProfileBrand,
  institutionAttribution,
  offeringAttribution,
  offeringProfileBrand,
  siteProfileBrand,
} from "./profile-brand";
import type { WebsiteSnapshot } from "../../src/reference/fixtures/site-launch-state";
import type { ParticipantProfile } from "./participant-intelligence";
import type { CommunityEvent } from "./event-state";
import type { Persona } from "./persona";

import {
  communityDateLabel,
  communityDateTile,
  communityMonthDayLabel,
  communityTimeRange,
  communityToday,
} from "./community-schedule";

export { learningScheduleLabel } from "./community-cards";
import {
  LearningOfferingCard,
  CommunityFacultyCard,
  CommunityProgramCard,
  CommunityInstitutionCard,
  CommunitySiteCard,
  CommunityEventCard,
} from "./community-cards";

/** Shares only public offering information, never the learner's enrollment, activity or identity. */
export type InternalLearningShare = {
  sender: string;
  onSend: (id: string, recipient: string) => boolean;
};

/** Copy, device share, email, text and QR for one public page. Nothing about the viewer is included. */
function SharePublicPage({
  open,
  onClose,
  heading,
  description,
  linkLabel,
  title,
  organization,
  path,
  qr,
  status,
  onStatus,
  children,
}: {
  open: boolean;
  onClose: () => void;
  heading: string;
  description: string;
  linkLabel: string;
  title: string;
  organization?: string;
  path: string;
  qr: { title: string; caption: string };
  status: string;
  onStatus: (status: string) => void;
  children?: ReactNode;
}) {
  const [showQr, setShowQr] = useState(false);
  const url = new URL("/#" + path, window.location.origin).href;
  const message = title + (organization ? " · " + organization : "") + "\n" + url;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      onStatus("Link copied.");
    } catch {
      onStatus("Copy the link from the field below.");
    }
  }
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, text: organization, url });
        onStatus("Share completed.");
      } else {
        await copy();
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        onStatus("Sharing unavailable. Copy the link or use email.");
      }
    }
  }
  return (
    <Modal open={open} onClose={onClose} label={heading}>
      <Surface padding="relaxed">
        <Stack gap="standard">
          <Inline justify="between">
            <Typography as="h2" variant="section">
              {heading}
            </Typography>
            <Button variant="ghost" size="icon" aria-label="Close share dialog" onClick={onClose}>
              <ProductIcon name="close" />
            </Button>
          </Inline>
          <Typography as="p" tone="muted">
            {description}
          </Typography>
          <Field label={linkLabel}>
            <Input value={url} readOnly onFocus={(event) => event.currentTarget.select()} />
          </Field>
          <Inline>
            <Button variant="outline" size="sm" onClick={() => void copy()}>
              Copy link
            </Button>
            {typeof navigator.share === "function" && (
              <Button variant="outline" size="sm" onClick={() => void share()}>
                Share using device
              </Button>
            )}
            <Link href={"mailto:?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(message)}>
              Email
            </Link>
            <Link href={"sms:?body=" + encodeURIComponent(message)}>Text message</Link>
          </Inline>
          <Button variant="outline" size="sm" aria-expanded={showQr} onClick={() => setShowQr(!showQr)}>
            {showQr ? "Hide QR code" : "Show QR code"}
          </Button>
          {showQr && (
            <ImagePreview
              title={qr.title}
              alt={"Scan to view " + title}
              state={(() => {
                const src = publicLinkQrImage(url);
                return src
                  ? { kind: "ready" as const, src }
                  : {
                      kind: "unavailable" as const,
                      message: "This URL is too long for the local QR preview. Copy the link instead.",
                    };
              })()}
              caption={qr.caption}
            />
          )}
          {children}
          <Typography as="p" role="status">
            {status}
          </Typography>
        </Stack>
      </Surface>
    </Modal>
  );
}

/** Icon share command for a public page header. Sharing never includes a learning record. */
export function SharePublicProfile({
  kind,
  title,
  organization,
  path,
}: {
  kind: "class" | "event" | "faculty profile" | "program";
  title: string;
  organization?: string;
  path: string;
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  return (
    <>
      <Tooltip content={"Share " + kind} describe={false}>
        <Button
          variant="outline"
          size="icon"
          aria-label={"Share " + kind}
          aria-haspopup="dialog"
          onClick={() => {
            setStatus("");
            setOpen(true);
          }}
        >
          <ProductIcon name="share" />
        </Button>
      </Tooltip>
      <SharePublicPage
        open={open}
        onClose={() => setOpen(false)}
        heading={"Share " + kind}
        description="Anyone with the link can view this public page. Your learning record is not shared."
        linkLabel="Public page link"
        title={title}
        organization={organization}
        path={path}
        qr={{
          title: "Public page QR code",
          caption: "Scan with a phone camera to open this public page. No private learning information is included.",
        }}
        status={status}
        onStatus={setStatus}
      />
    </>
  );
}

export function ShareLearning({
  id,
  internal,
  iconOnly = false,
  outlined = false,
}: {
  id: string;
  internal?: InternalLearningShare;
  iconOnly?: boolean;
  /** Page headers outline their icons; cards keep them quiet. */
  outlined?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [recipient, setRecipient] = useState("");
  const recipients =
    internal && learningSharePeople.some((person) => person.id === internal.sender)
      ? learningSharePeople.filter((person) => person.id !== internal.sender)
      : [];
  const offering = publicLearningOffering(id);
  if (!offering) return null;
  return (
    <>
      {iconOnly ? (
        <Tooltip content="Share class" describe={false}>
          <Button
            variant={outlined ? "outline" : "ghost"}
            size="icon"
            aria-label="Share class"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            <ProductIcon name="share" />
          </Button>
        </Tooltip>
      ) : (
        <Button variant="outline" size="sm" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          Share class
        </Button>
      )}
      <SharePublicPage
        open={open}
        onClose={() => setOpen(false)}
        heading="Share class"
        description="Anyone with the link can view this public offering. Your learning record is not shared."
        linkLabel="Public class link"
        title={offering.title}
        organization={offering.organization}
        path={publicLearningPath(id)}
        qr={{
          title: "Public class QR code",
          caption:
            "Scan with a phone camera to open the public class page. No private learning information is included.",
        }}
        status={status}
        onStatus={setStatus}
      >
        {recipients.length > 0 && internal && (
          <Stack gap="compact">
            <Field label="Recommend to another learner">
              <Select value={recipient} onChange={(event) => setRecipient(event.target.value)}>
                <option value="">Select a recipient</option>
                {recipients.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Button
              variant="outline"
              size="sm"
              disabled={!recipients.some((person) => person.id === recipient)}
              onClick={() => {
                const sent = internal.onSend(id, recipient);
                setStatus(sent ? "Recommendation added to the recipient’s notifications." : "Recommendation not sent.");
                if (sent) setRecipient("");
              }}
            >
              Send recommendation
            </Button>
            <Typography as="p" tone="muted" variant="caption">
              Recommendations are delivered in-app only.
            </Typography>
          </Stack>
        )}
      </SharePublicPage>
    </>
  );
}

export function LearningActions({
  id,
  saved,
  onToggle,
  internal,
  showDetails = true,
  iconOnly = false,
  outlined = false,
}: {
  id: string;
  saved: boolean;
  showDetails?: boolean;
  iconOnly?: boolean;
  outlined?: boolean;
  onToggle: (id: string) => void;
  internal?: InternalLearningShare;
}) {
  if (!publicLearningOffering(id)) return null;
  if (iconOnly)
    return (
      <Inline gap={outlined ? "compact" : "none"} wrap={false}>
        <Tooltip content={saved ? "Remove saved class" : "Save for later"} describe={false}>
          <Button
            variant={outlined ? "outline" : "ghost"}
            size="icon"
            aria-label={saved ? "Remove saved class" : "Save for later"}
            aria-pressed={saved}
            onClick={() => onToggle(id)}
          >
            <ProductIcon name={saved ? "favorited" : "favorite"} />
          </Button>
        </Tooltip>
        <ShareLearning id={id} internal={internal} iconOnly outlined={outlined} />
      </Inline>
    );
  return (
    <Inline>
      <Button variant="outline" size="sm" aria-pressed={saved} onClick={() => onToggle(id)}>
        <ProductIcon name={saved ? "favorited" : "favorite"} />
        {saved ? "Saved" : "Save for later"}
      </Button>
      <ShareLearning id={id} internal={internal} />
      {showDetails && <Link href={"#" + publicLearningPath(id)}>View class details</Link>}
    </Inline>
  );
}

const mobileDiscoveryQuery = "(max-width: 639px)";
function subscribeMobileDiscovery(callback: () => void) {
  const media = window.matchMedia(mobileDiscoveryQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function LearningDiscovery({
  placements,
  saved,
  onToggle,
  offerings,
  internal,
  searchable = false,
  registrationAllowed = false,
  goals = [],
  preferences = {},
  title = "Discover your next class",
  empty = "No matching learning opportunities.",
}: {
  placements: EcosystemState;
  saved: readonly string[];
  onToggle: (id: string) => void;
  offerings: readonly DemoOffering[];
  internal?: InternalLearningShare;
  searchable?: boolean;
  registrationAllowed?: boolean;
  goals?: readonly string[];
  preferences?: LearningPreferenceSignals;
  title?: string;
  empty?: string;
}) {
  const [query, setQuery] = useState("");
  const [site, setSite] = useState("");
  const [institution, setInstitution] = useState("");
  const [format, setFormat] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const mobile = useSyncExternalStore(
    subscribeMobileDiscovery,
    () => window.matchMedia(mobileDiscoveryQuery).matches,
    () => false,
  );
  const filtered = !!(query.trim() || institution || site || format);
  const clearFilters = () => {
    setQuery("");
    setInstitution("");
    setSite("");
    setFormat("");
  };
  const institutions = publicInstitutions().filter((item) =>
    offerings.some((offering) => offering.organization === item.name),
  );
  const sites = [...new Set(offerings.map((offering) => offering.site))].sort();
  const formats = [...new Set(offerings.map((offering) => offering.delivery))].sort();
  const visible = offerings.filter(
    (offering) =>
      (!site || offering.site === site) &&
      (!format || offering.delivery === format) &&
      (!institution ||
        publicInstitutions().some((item) => item.id === institution && item.name === offering.organization)) &&
      publicOfferingSearchText(offering).includes(query.trim().toLowerCase()),
  );
  // The reference fixture uses the first three distinct public offerings in caller order.
  // Production editorial selection belongs to the application, not the design system.
  const featured = offerings
    .filter((offering, index) => offerings.findIndex((item) => item.id === offering.id) === index)
    .slice(0, 3)
    .map((offering) => ({
      id: offering.id,
      title: offering.title,
      subtitle: offering.description,
      publisher: offering.organization,
      imageSrc: offeringProfileBrand(offering).coverImageSrc ?? offeringProfileBrand(offering).imageSrc,
      href: "#" + publicLearningPath(offering.id),
      label: "Explore class",
    }));
  const scopeFilters = (
    <>
      <Field label="Providing institution">
        <Select value={institution} onChange={(event) => setInstitution(event.target.value)}>
          <option value="">All institutions</option>
          {institutions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Learning site">
        <Select value={site} onChange={(event) => setSite(event.target.value)}>
          <option value="">All available sites</option>
          {sites.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Learning format">
        <Select value={format} onChange={(event) => setFormat(event.target.value)}>
          <option value="">All formats</option>
          {formats.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </Select>
      </Field>
    </>
  );
  return (
    <Panel title={title}>
      <Stack>
        {searchable && (
          <Grid columns={4}>
            <Field label="Find a class">
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Class, topic or instructor"
              />
            </Field>
            {!mobile && scopeFilters}
            {mobile && (
              <Button variant="outline" onClick={() => setFiltersOpen(true)}>
                Filters
              </Button>
            )}
          </Grid>
        )}
        {searchable && mobile && (
          <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} label="Learning filters" presentation="sheet">
            <Panel title="Learning filters">
              <Stack>
                {scopeFilters}
                <Inline justify="between">
                  <Button variant="ghost" onClick={clearFilters}>
                    Clear filters
                  </Button>
                  <Button onClick={() => setFiltersOpen(false)}>Show {visible.length} results</Button>
                </Inline>
              </Stack>
            </Panel>
          </Modal>
        )}
        {searchable && (
          <Inline justify="between">
            <Typography as="p" variant="caption" tone="muted" role="status">
              {visible.length} {visible.length === 1 ? "class" : "classes"} found
            </Typography>
            {filtered && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </Inline>
        )}
        {searchable && !filtered && featured.length > 0 && (
          <RotatingDashboardBanner
            items={featured}
            label="Featured learning"
            presentation="feature"
            autoAdvance={false}
          />
        )}
        {visible.length === 0 && <EmptyState title={empty} kind={filtered ? "matches" : "records"} />}
        <CardCollection>
          {visible.map((offering) => {
            const registered = Object.hasOwn(placements, offering.id);
            const reason = learningRecommendationReason(offering, placements, goals, preferences);
            return (
              <LearningOfferingCard
                key={offering.id}
                offering={offering}
                status={
                  registered ? (
                    <StatusBadge
                      tone={
                        offering.lessons.every((lesson) => placements[offering.id]?.includes(lesson))
                          ? "success"
                          : "info"
                      }
                    >
                      {offering.lessons.every((lesson) => placements[offering.id]?.includes(lesson))
                        ? "Completed"
                        : "Registered"}
                    </StatusBadge>
                  ) : undefined
                }
                reason={registered ? undefined : reason}
                headerActions={
                  <LearningActions
                    id={offering.id}
                    saved={saved.includes(offering.id)}
                    onToggle={onToggle}
                    internal={internal}
                    iconOnly
                    showDetails={false}
                  />
                }
                actions={
                  <Button asChild>
                    <Link variant="standalone" href={"#" + publicLearningPath(offering.id)}>
                      {registered && registrationAllowed
                        ? "Open class"
                        : !registrationAllowed
                          ? "View class"
                          : offering.admission === "application"
                            ? "Apply"
                            : offering.experienceProfile === "community-workshop" || offering.admission === "guardian"
                              ? "Register"
                              : "Enroll"}
                    </Link>
                  </Button>
                }
              />
            );
          })}
        </CardCollection>
      </Stack>
    </Panel>
  );
}

/** Public, presentation-only reference landing page. No identity or participation records are exposed to guests. */
export function PublicLearningDetails({
  offering,
  onContinue,
  actionLabel,
  registered = false,
  actions,
  registrationAction,
  registrationUnavailable = false,
  onReturn,
  website,
}: {
  offering: DemoOffering;
  website?: WebsiteSnapshot;
  onContinue: () => void;
  actionLabel: string;
  registered?: boolean;
  actions?: ReactNode;
  registrationAction?: ReactNode;
  /** This viewer cannot register, so the header offers no registration command. */
  registrationUnavailable?: boolean;
  onReturn?: () => void;
}) {
  const brand = offeringProfileBrand(offering, website);
  const relationships = publicOfferingRelationships(offering.id);
  const attribution = offeringAttribution(offering, website);
  const related = relatedPublicOfferings(offering.id);
  const editorial = publicOfferingEditorial(offering.id);
  const date = offering.schedule ? communityDateLabel(offering.schedule.date, "long") : undefined;
  const timeLabel = offering.schedule ? communityTimeRange(offering.schedule.start, offering.schedule.end) : undefined;
  const isWorkshop = offering.experienceProfile === "community-workshop";
  const registration = useRef<HTMLDivElement>(null);
  return (
    <PageFrame width="wide" id="main-content">
      <Stack gap="relaxed">
        <RecordLayout
          header={
            <RecordHeader
              title={offering.title}
              identity={{ kind: "class", imageSrc: brand.imageSrc }}
              presentation="profile"
              breadcrumbs={onReturn && <BackNavigation onBack={onReturn} />}
              coverImageSrc={brand.coverImageSrc}
              coverImageFit={brand.coverImageFit}
              brandAccent={brand.brandAccent}
              actions={
                <Inline>
                  {!registrationUnavailable && (
                    <Button
                      onClick={() => {
                        // A registration form is completed in its panel; otherwise continue directly.
                        if (!registrationAction) return onContinue();
                        registration.current?.scrollIntoView({ block: "center" });
                        registration.current?.focus({ preventScroll: true });
                      }}
                    >
                      {registered ? "Open class" : "Register"}
                    </Button>
                  )}
                  {actions ?? <ShareLearning id={offering.id} iconOnly outlined />}
                </Inline>
              }
              subtitle={editorial?.headline ?? offering.description}
              status={
                <Typography as="div">
                  By <RecordAttribution {...attribution.provider} />
                </Typography>
              }
              metadata={[
                { label: "Location", value: <RecordAttribution {...attribution.site} /> },
                { label: "Delivery", value: offering.delivery },
              ]}
            />
          }
          main={
            <Stack gap="relaxed">
              <Panel title="About this class">
                <Stack>
                  <Typography as="p" variant="reading">
                    {editorial?.overview ?? offering.description}
                  </Typography>
                  <RecordFacts
                    items={[
                      { label: "Learning experience", value: isWorkshop ? "Community workshop" : "Learning class" },
                      { label: "Topics", value: String(offering.lessons.length) },
                      ...(editorial ? [{ label: "Who this is for", value: editorial.audience }] : []),
                    ]}
                  />
                </Stack>
              </Panel>
              {editorial && (
                <Panel title="What you'll learn">
                  <Stack role="list">
                    {editorial.objectives.map((objective) => (
                      <Inline key={objective} align="start" role="listitem" wrap={false}>
                        <ProductIcon name="class" size="compact" />
                        <Typography as="span">{objective}</Typography>
                      </Inline>
                    ))}
                  </Stack>
                </Panel>
              )}
              <Panel title="Class outline">
                <Stack gap="compact" role="list">
                  {offering.lessons.map((lesson, index) => (
                    <Inline key={lesson} align="start" role="listitem" wrap={false}>
                      <Typography as="span" tone="muted" variant="caption">
                        {String(index + 1).padStart(2, "0")}
                      </Typography>
                      <Typography as="span">{lesson}</Typography>
                    </Inline>
                  ))}
                </Stack>
              </Panel>
              {editorial && (
                <Panel title="Before you attend">
                  <Typography as="p">{editorial.preparation}</Typography>
                </Panel>
              )}
            </Stack>
          }
          rail={
            <Panel title="Class registration">
              <Stack gap="relaxed">
                <Stack gap="compact">
                  <Typography as="p" variant="metric">
                    Free
                  </Typography>
                  <Typography as="p" variant="caption" tone="muted">
                    No registration fee
                  </Typography>
                </Stack>
                <RecordFacts
                  columns={1}
                  items={[
                    { label: "When", value: date ?? "Schedule not published" },
                    ...(timeLabel ? [{ label: "Time", value: timeLabel }] : []),
                    { label: "Where", value: <RecordAttribution {...attribution.site} /> },
                    { label: "Format", value: offering.delivery },
                    {
                      label: "Registration",
                      value:
                        offering.admission === "guardian"
                          ? "Guardian consent required"
                          : offering.admission === "application"
                            ? "Application and review"
                            : "Direct registration",
                    },
                  ]}
                />
                <div ref={registration} tabIndex={-1}>
                  <ActionFooter layout="inline" mobilePersistent>
                    {registrationAction ?? <Button onClick={onContinue}>{actionLabel}</Button>}
                  </ActionFooter>
                </div>
              </Stack>
            </Panel>
          }
          railLabel="Registration and schedule"
        />
        <Panel title="Your instructor">
          {relationships.faculty.length ? (
            <CardCollection>
              {relationships.faculty.map((person) => (
                <CommunityFacultyCard key={person.id} id={person.id} />
              ))}
            </CardCollection>
          ) : (
            <Typography as="p" tone="muted">
              Instructor details have not been published.
            </Typography>
          )}
        </Panel>
        <Panel title="About the provider">
          <CardCollection>
            {attribution.provider.href && (
              <CommunityInstitutionCard id={attribution.provider.href.split("/").at(-1)!} />
            )}
            {attribution.site.href && (
              <CommunitySiteCard id={attribution.site.href.split("/").at(-1)!} website={website} />
            )}
          </CardCollection>
        </Panel>
        {relationships.programs.length > 0 && (
          <Panel title="Part of a program">
            <CardCollection>
              {relationships.programs.map((program) => (
                <CommunityProgramCard key={program.id} id={program.id} />
              ))}
            </CardCollection>
          </Panel>
        )}
        {related.length > 0 && (
          <Panel title="You might also like">
            <CardCollection>
              {related.map((item) => (
                <LearningOfferingCard key={item.id} offering={item} />
              ))}
            </CardCollection>
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}

export function LearningCollections({
  placements,
  profile,
  saved,
  onToggle,
  internal,
  registrationAllowed = false,
}: {
  placements: EcosystemState;
  profile?: ParticipantProfile;
  saved: readonly string[];
  onToggle: (id: string) => void;
  internal?: InternalLearningShare;
  registrationAllowed?: boolean;
}) {
  const [selected, setSelected] = useState("");
  const collections = collectionSuggestions(profile);
  const active = collections.find((item) => item.id === selected);
  return (
    <Panel
      title="Curated learning collections"
      description="Optional groups of public classes to explore at your own pace. No required sequence or credential."
    >
      <Stack>
        {active ? (
          <Stack>
            <Field label="Explore a collection">
              <Select value={selected} onChange={(event) => setSelected(event.target.value)}>
                <option value="">All collections</option>
                {collections.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </Select>
            </Field>
            <Typography as="p">{active.description}</Typography>
            <Typography as="p" tone="muted">
              {collectionProgress(active.id, placements).completed} of {collectionProgress(active.id, placements).total}{" "}
              classes completed
            </Typography>
            <LearningDiscovery
              placements={placements}
              saved={saved}
              onToggle={onToggle}
              internal={internal}
              registrationAllowed={registrationAllowed}
              goals={profile?.goals}
              preferences={profile}
              offerings={collectionOfferings(active.id)}
              title={active.title}
            />
          </Stack>
        ) : (
          <CardCollection mobilePaging="Learning collection cards">
            {collections.map((item) => {
              const progress = collectionProgress(item.id, placements);
              return (
                <EntityCard
                  key={item.id}
                  title={item.title}
                  meta={progress.total + (progress.total === 1 ? " class" : " classes")}
                  actions={
                    <Button variant="outline" aria-label={"Explore " + item.title} onClick={() => setSelected(item.id)}>
                      Explore
                    </Button>
                  }
                >
                  {item.description}
                </EntityCard>
              );
            })}
          </CardCollection>
        )}
      </Stack>
    </Panel>
  );
}

export function CommunityDiscovery({
  events,
  persona,
  profile,
  date,
}: {
  events: readonly CommunityEvent[];
  persona: Persona;
  profile?: ParticipantProfile;
  date: string;
}) {
  const suggestions = discoverCommunityEvents(events, persona, date, profile);
  return (
    <Panel
      title="Discover community events"
      description="Upcoming events you can attend, separate from your registered schedule."
    >
      <Stack>
        {!suggestions.length && (
          <Typography as="p" tone="muted">
            No additional published events are available.
          </Typography>
        )}
        <CardCollection>
          {suggestions.map(({ event, reason }) => (
            <CommunityEventCard
              key={event.id}
              event={event}
              href={"#" + communityEventPath(event.id)}
              reason={reason}
            />
          ))}
        </CardCollection>
      </Stack>
    </Panel>
  );
}

/** Public profile navigation never changes the signed-in persona or grants operational access. */
export function PublicInstitutionProfile({
  id,
  onReturn,
  kind = "institution",
  website,
  events = [],
  follows,
  onFollowChange,
}: {
  id: string;
  onReturn: () => void;
  kind?: "institution" | "site";
  website?: WebsiteSnapshot;
  events?: readonly CommunityEvent[];
  follows?: readonly InstitutionFollow[];
  onFollowChange?: (
    id: string,
    action: "follow" | "unfollow" | "enable-announcements" | "disable-announcements",
  ) => void;
}) {
  const [tab, setTab] = useState("overview");
  const [sharing, setSharing] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const site = kind === "site" ? publicLearningSite(id) : undefined;
  const institution = kind === "site" ? site?.institution : publicInstitution(id);
  const profile = institution && publicCommunityProfile(institution.id, site?.id, events);
  if (!institution || !profile || (kind === "site" && !site))
    return <NotFoundPage message="Public community profile unavailable." onReturn={onReturn} />;
  const name = site?.name ?? institution.name;
  const follow = follows?.find((row) => row.id === institution.id);
  const announcements = site ? [] : publicInstitutionAnnouncements(institution.id);
  const brand = site ? siteProfileBrand(site.id, website) : institutionProfileBrand(institution.id);
  const offerings = site?.offerings ?? institution.offerings;
  const formats = [...new Set(offerings.map((offering) => offering.delivery))].join(" · ");
  const expertise = [...new Set(profile.faculty.flatMap((person) => [...person.expertise]))];
  const sites = site
    ? []
    : [
        ...new Map(
          institution.offerings.flatMap((offering) => {
            const href = publicLearningSiteHref(offering);
            return href ? [[href, offering.site] as const] : [];
          }),
        ),
      ];
  const [program] = profile.programs;
  const upcoming = profile.events.filter((event) => event.date >= communityToday());
  const [nextEvent] = upcoming;
  const aboutText =
    brand.about ??
    (site
      ? "Explore the public classes and learning opportunities at this reference learning site."
      : (profile.editorial?.about ?? institution.kind));
  const aboutTitle = site ? "About this site" : "About this institution";
  const tabs = [
    {
      id: "learning",
      label: "Learning",
      content: (
        <Stack gap="relaxed">
          <ProfileSection title="Classes">
            <CardCollection>
              {offerings.map((offering) => (
                <LearningOfferingCard key={offering.id} offering={offering} />
              ))}
            </CardCollection>
          </ProfileSection>
          <ProfileSection title="Programs">
            {profile.programs.length ? (
              <CardCollection>
                {profile.programs.map((item) => (
                  <CommunityProgramCard key={item.id} id={item.id} />
                ))}
              </CardCollection>
            ) : (
              <EmptyState title="No published programs" description="Individual classes may still be available." />
            )}
          </ProfileSection>
        </Stack>
      ),
    },
    {
      id: "faculty",
      label: "Faculty",
      content: (
        <ProfileSection title="Faculty and educators">
          {profile.faculty.length ? (
            <CardCollection>
              {profile.faculty.map((person) => (
                <CommunityFacultyCard key={person.id} id={person.id} />
              ))}
            </CardCollection>
          ) : (
            <EmptyState
              title="No published faculty profiles"
              description="Explore the learning catalog for available classes."
            />
          )}
        </ProfileSection>
      ),
    },
    {
      id: "events",
      label: "Events",
      content: (
        <ProfileSection title="Public events">
          {profile.events.length ? (
            <CardCollection>
              {profile.events.map((event) => (
                <CommunityEventCard key={event.id} event={event} href={"#" + publicEventPath(event.id)} />
              ))}
            </CardCollection>
          ) : (
            <EmptyState
              title="No public events listed"
              description="Explore classes or return when new events are published."
            />
          )}
        </ProfileSection>
      ),
    },
    ...(sites.length
      ? [
          {
            id: "sites",
            label: "Sites",
            content: (
              <ProfileSection title="Learning sites">
                <CardCollection>
                  {sites.map(([href]) => (
                    <CommunitySiteCard key={href} id={href.split("/").at(-1)!} website={website} />
                  ))}
                </CardCollection>
              </ProfileSection>
            ),
          },
        ]
      : []),
    {
      id: "about",
      label: "About",
      content: (
        <ProfileSection title={aboutTitle}>
          <Stack>
            {brand.welcomeMessage && (
              <Typography as="p" variant="reading">
                {brand.welcomeMessage}
              </Typography>
            )}
            <Typography as="p" variant="reading">
              {aboutText}
            </Typography>
            {!site && profile.editorial?.community && (
              <Typography as="p" variant="reading">
                {profile.editorial.community}
              </Typography>
            )}
          </Stack>
        </ProfileSection>
      ),
    },
  ];
  return (
    <PageFrame width="wide" id="main-content">
      <ProfileLayout
        title={name}
        subtitle={site ? undefined : institution.kind}
        attribution={
          site && (
            <>
              Provided by <RecordAttribution {...institutionAttribution(institution.name)} />
            </>
          )
        }
        identity={{ kind: site ? "site" : "organization", imageSrc: brand.imageSrc }}
        cover={brand.coverImageSrc ? { imageSrc: brand.coverImageSrc, fit: brand.coverImageFit } : undefined}
        breadcrumbs={<BackNavigation onBack={onReturn} />}
        primaryAction={{ label: "Explore classes", onSelect: () => setTab("learning") }}
        follow={
          !site && onFollowChange
            ? {
                following: !!follow,
                onFollowingChange: (following) => onFollowChange(institution.id, following ? "follow" : "unfollow"),
              }
            : undefined
        }
        onShare={() => {
          setShareStatus("");
          setSharing(true);
        }}
        overview={{
          about: { title: aboutTitle, text: brand.welcomeMessage ?? aboutText },
          highlights: { title: "What you can learn", items: expertise },
          list: {
            title: "Upcoming events",
            items: upcoming.slice(0, 4).map((event) => ({
              id: event.id,
              lead: communityMonthDayLabel(event.date),
              title: event.title,
              detail: communityTimeRange(event.start, event.end) + " · " + event.location,
              href: "#" + publicEventPath(event.id),
            })),
            more: profile.events.length > 1 ? { tabId: "events" } : undefined,
          },
          offerings: {
            title: "Explore classes",
            items: offerings.slice(0, 2).map((offering) => ({
              id: offering.id,
              title: offering.title,
              description: publicOfferingEditorial(offering.id)?.overview ?? offering.description,
              imageSrc: offeringProfileBrand(offering, website).imageSrc,
              meta: offering.delivery + " · Free",
              href: "#" + publicLearningPath(offering.id),
            })),
            more: offerings.length > 1 ? { tabId: "learning" } : undefined,
          },
          people: {
            title: "Meet your educators",
            items: profile.faculty.slice(0, 3).map((person) => ({
              id: person.id,
              name: person.name,
              role: person.role,
              imageSrc: demoPortrait(person.id),
              href: publicFacultyHref(person.id),
            })),
            more: profile.faculty.length > 1 ? { tabId: "faculty" } : undefined,
          },
        }}
        tabs={tabs}
        selectedTab={tab}
        onTabChange={setTab}
        details={{
          title: site ? "Site details" : "Institution details",
          facts: [
            { label: "Learning formats", value: formats },
            ...(sites.length
              ? [
                  {
                    label: sites.length === 1 ? "Learning site" : "Learning sites",
                    value: (
                      <Stack gap="compact">
                        {sites.map(([href, label]) => (
                          <span key={href}>
                            <Link variant="entity" href={href}>
                              {label}
                            </Link>
                          </span>
                        ))}
                      </Stack>
                    ),
                  },
                ]
              : []),
            ...(nextEvent ? [{ label: "Next event", value: communityDateLabel(nextEvent.date) }] : []),
          ],
        }}
        related={
          program && {
            title: program.name,
            subtitle: "Featured program",
            description: program.description,
            href: publicProgramHref(program.id),
            identity: { kind: "program" },
          }
        }
        supporting={
          <>
            {announcements.length > 0 && (
              <DashboardPanel title="Announcements">
                <Stack>
                  {announcements.map((item) => (
                    <Stack key={item.id} gap="compact">
                      <Typography as="h3" variant="subheading">
                        {item.title}
                      </Typography>
                      <Typography as="p">{item.body}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </DashboardPanel>
            )}
            {!site && follow && onFollowChange && (
              <DashboardPanel title="Your relationship">
                <Stack>
                  <Typography as="p">Following · Recommendations may include this institution.</Typography>
                  <Field label="Receive institutional announcements in-app" layout="row">
                    <Checkbox
                      checked={follow.announcements}
                      onChange={(event) =>
                        onFollowChange(
                          institution.id,
                          event.target.checked ? "enable-announcements" : "disable-announcements",
                        )
                      }
                    />
                  </Field>
                  <Typography as="p" variant="caption" tone="muted">
                    Following does not grant affiliation, enrollment or access.
                  </Typography>
                </Stack>
              </DashboardPanel>
            )}
          </>
        }
      />
      <SharePublicPage
        open={sharing}
        onClose={() => setSharing(false)}
        heading={site ? "Share site" : "Share institution"}
        description="Anyone with the link can view this public page. Your learning record is not shared."
        linkLabel="Public page link"
        title={name}
        organization={site ? institution.name : undefined}
        path={"/community/" + (site ? "sites/" + site.id : "institutions/" + institution.id)}
        qr={{
          title: "Public page QR code",
          caption: "Scan with a phone camera to open this public page. No private learning information is included.",
        }}
        status={shareStatus}
        onStatus={setShareStatus}
      />
    </PageFrame>
  );
}

export function PublicCommunityRelatedProfile({
  id,
  kind,
  onReturn,
}: {
  id: string;
  kind: "faculty" | "program";
  onReturn: () => void;
}) {
  const [tab, setTab] = useState("overview");
  if (kind === "faculty") {
    const person = publicFaculty(id);
    if (!person) return <NotFoundPage message="Public faculty profile unavailable." onReturn={onReturn} />;
    const programs = [
      ...new Map(
        person.offerings
          .flatMap((offering) => publicOfferingRelationships(offering.id).programs)
          .map((program) => [program.id, program] as const),
      ).values(),
    ];
    return (
      <PersonProfilePage
        state={{
          kind: "ready",
          profile: {
            name: person.name,
            subtitle: person.role,
            photoSrc: demoPortrait(person.id),
            biography: person.biography,
            expertise: person.expertise,
            background: [{ label: "Teaching approach", value: person.teachingApproach }],
            headerMetadata: [
              {
                label: "Institution",
                value: <RecordAttribution {...institutionAttribution(person.institution.name)} />,
              },
            ],
            facts: [
              { label: "Public classes", value: String(person.offerings.length) },
              {
                label: "Teaching formats",
                value: [...new Set(person.offerings.map((item) => item.delivery))].join(" · "),
              },
              {
                label: "Learning site",
                value: <RecordAttribution name={person.site.name} href={"#/community/sites/" + person.site.id} />,
              },
            ],
            portfolio: person.offerings.map((offering) => ({
              id: offering.id,
              title: offering.title,
              detail: offering.delivery,
              description: publicOfferingEditorial(offering.id)?.overview ?? offering.description,
              imageSrc: offeringProfileBrand(offering).imageSrc,
              facts: [
                { label: "Topics", value: String(offering.lessons.length) },
                {
                  label: "Schedule",
                  value: offering.schedule ? communityDateLabel(offering.schedule.date) : "Not published",
                },
              ],
              href: "#" + publicLearningPath(offering.id),
              openAllowed: true,
            })),
          },
        }}
        rail={
          programs.length > 0 && (
            <Panel title="Related programs">
              <Stack>
                {programs.map((program) => (
                  <CommunityProgramCard key={program.id} id={program.id} />
                ))}
              </Stack>
            </Panel>
          )
        }
        breadcrumbs={<BackNavigation onBack={onReturn} />}
        actions={
          <SharePublicProfile
            kind="faculty profile"
            title={person.name}
            organization={person.institution.name}
            path={"/community/faculty/" + person.id}
          />
        }
      />
    );
  }
  const program = publicProgram(id);
  if (!program) return <NotFoundPage message="Public program profile unavailable." onReturn={onReturn} />;
  const brand = institutionProfileBrand(program.institution.id);
  return (
    <ProgramProfilePage
      selectedTab={tab}
      onTabChange={setTab}
      state={{
        kind: "ready",
        record: {
          name: program.name,
          subtitle: "Community learning program",
          description: program.description,
          coverImageSrc: brand.coverImageSrc,
          brandAccent: brand.brandAccent,
          headerMetadata: [
            {
              label: "Provided by",
              value: (
                <RecordAttribution
                  name={program.institution.name}
                  href={publicInstitutionHref(program.institution.name)}
                  imageSrc={brand.imageSrc}
                />
              ),
            },
          ],
          facts: [
            { label: "Public classes", value: String(program.offerings.length) },
            { label: "Faculty", value: String(program.faculty.length) },
            {
              label: "Learning formats",
              value: [...new Set(program.offerings.map((item) => item.delivery))].join(" · "),
            },
            {
              label: "Learning site",
              value: <RecordAttribution name={program.site.name} href={"#/community/sites/" + program.site.id} />,
            },
          ],
          offerings: {
            rows: program.offerings.map((offering) => ({
              id: offering.id,
              name: offering.title,
              description: publicOfferingEditorial(offering.id)?.overview ?? offering.description,
              photoSrc: offeringProfileBrand(offering).imageSrc,
              detail: offering.delivery,
              version: "Reference",
              participation: "Free",
              openAllowed: true,
              href: "#" + publicLearningPath(offering.id),
            })),
          },
          faculty: {
            rows: program.faculty.map((person) => ({
              id: person.id,
              name: person.name,
              photoSrc: demoPortrait(person.id),
              description: person.biography,
              role: person.role,
              openAllowed: true,
              href: publicFacultyHref(person.id),
            })),
          },
        },
      }}
      breadcrumbs={<BackNavigation onBack={onReturn} />}
      actions={
        <Inline>
          <Button onClick={() => setTab("offerings")}>Explore classes</Button>
          <SharePublicProfile
            kind="program"
            title={program.name}
            organization={program.institution.name}
            path={"/community/programs/" + program.id}
          />
        </Inline>
      }
    />
  );
}

/** Signed-out public event projection; no operational or participant record is supplied. */
export function PublicEventDetails({
  id,
  events,
  onContinue,
  onReturn,
}: {
  id: string;
  events: readonly CommunityEvent[];
  onContinue: () => void;
  onReturn: () => void;
}) {
  const event = publicEvents(events).find((item) => item.id === id);
  if (!event) return <NotFoundPage message="Public event unavailable." onReturn={onReturn} />;
  const site = event.publicSiteId ? publicLearningSite(event.publicSiteId) : undefined;
  const host = site ? institutionAttribution(site.institution.name) : undefined;
  return (
    <PageFrame width="wide" id="main-content">
      <Stack gap="relaxed">
        <RecordLayout
          header={
            <RecordHeader
              title={event.title}
              presentation="profile"
              identity={{ kind: "event", date: communityDateTile(event.date) }}
              breadcrumbs={<BackNavigation onBack={onReturn} />}
              actions={
                <Inline>
                  <Button onClick={onContinue}>Register</Button>
                  <SharePublicProfile
                    kind="event"
                    title={event.title}
                    organization={host?.name}
                    path={publicEventPath(event.id)}
                  />
                </Inline>
              }
              subtitle={
                host ? (
                  <>
                    Hosted by <RecordAttribution {...host} />
                  </>
                ) : (
                  event.type
                )
              }
              metadata={[
                { label: "Event type", value: event.type },
                { label: "Date", value: communityDateLabel(event.date, "long") },
                { label: "Time", value: communityTimeRange(event.start, event.end) },
                { label: "Venue", value: event.location },
              ]}
            />
          }
          main={
            <Stack>
              <Panel title="About this event">
                <Typography as="p" variant="reading">
                  {event.description || "Event details have not been published."}
                </Typography>
              </Panel>
              <Panel title="Plan your visit">
                <RecordFacts
                  items={[
                    { label: "Date", value: communityDateLabel(event.date, "long") },
                    { label: "Time", value: communityTimeRange(event.start, event.end) },
                    { label: "Venue", value: event.location },
                    { label: "Audience", value: "Public community event" },
                  ]}
                />
                <Typography as="p" tone="muted">
                  Check registration availability and any published joining instructions before attending.
                </Typography>
              </Panel>
            </Stack>
          }
          rail={
            <Panel title="Event registration">
              <Stack>
                <RecordFacts
                  columns={1}
                  items={[
                    { label: "Date", value: communityDateLabel(event.date, "long") },
                    { label: "Time", value: communityTimeRange(event.start, event.end) },
                    { label: "Location", value: event.location },
                  ]}
                />
                <ActionFooter layout="inline" mobilePersistent>
                  <Button onClick={onContinue}>Sign in to register</Button>
                </ActionFooter>
                <Typography as="p" variant="caption" tone="muted">
                  Reference event. Sign in to see registration availability.
                </Typography>
              </Stack>
            </Panel>
          }
          railLabel="Event registration and schedule"
        />
        {site && (
          <Panel title="About the host">
            <CardCollection>
              <CommunityInstitutionCard id={site.institution.id} />
              <CommunitySiteCard id={site.id} />
            </CardCollection>
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}

/** Personal relationship management, not an organization workspace selector. */
export function InstitutionRelationships({
  follows,
  onChange,
}: {
  follows: readonly InstitutionFollow[];
  onChange: (id: string, action: "follow" | "unfollow" | "enable-announcements" | "disable-announcements") => void;
}) {
  return (
    <Panel
      title="Institutions you follow"
      description="Following helps personalize discovery. It does not confer membership, enrollment or access."
    >
      <Stack gap="relaxed">
        {publicInstitutions().map((institution) => {
          const follow = follows.find((item) => item.id === institution.id);
          return (
            <Stack key={institution.id} gap="compact">
              <Inline justify="between">
                <RecordAttribution
                  name={institution.name}
                  href={publicInstitutionHref(institution.name)}
                  imageSrc={institutionProfileBrand(institution.id).imageSrc}
                />
                <Button
                  variant="outline"
                  aria-label={(follow ? "Unfollow " : "Follow ") + institution.name}
                  onClick={() => onChange(institution.id, follow ? "unfollow" : "follow")}
                >
                  {follow ? "Unfollow" : "Follow"}
                </Button>
              </Inline>
              {follow && (
                <Field label={"In-app announcements from " + institution.name} layout="row">
                  <Checkbox
                    checked={follow.announcements}
                    onChange={(event) =>
                      onChange(institution.id, event.target.checked ? "enable-announcements" : "disable-announcements")
                    }
                  />
                </Field>
              )}
            </Stack>
          );
        })}
      </Stack>
    </Panel>
  );
}
