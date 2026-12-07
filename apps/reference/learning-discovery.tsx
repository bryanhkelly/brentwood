import { useState, type ReactNode } from "react";
import {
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
  ContentTabs,
  Grid,
  Avatar,
  EntityCard,
  PersonProfilePage,
  ProgramProfilePage,
  EventProfilePage,
  EmptyState,
  RecordAttribution,
  NotFoundPage,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import {
  learningRecommendationReason,
  learningSharePeople,
  personalLearningOfferings,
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

export function learningScheduleLabel(offering: DemoOffering) {
  const schedule = offering.schedule;
  if (!schedule) return "Schedule not published";
  const date = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(schedule.date + "T12:00:00Z"));
  return date + " · " + schedule.start + "–" + schedule.end + " Pacific";
}

/** Shares only public offering information, never the learner's enrollment, activity or identity. */
export type InternalLearningShare = {
  sender: string;
  onSend: (id: string, recipient: string) => boolean;
};

export function ShareLearning({ id, internal }: { id: string; internal?: InternalLearningShare }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [recipient, setRecipient] = useState("");
  const [showQr, setShowQr] = useState(false);
  const recipients =
    internal && learningSharePeople.some((person) => person.id === internal.sender)
      ? learningSharePeople.filter((person) => person.id !== internal.sender)
      : [];
  const offering = publicLearningOffering(id);
  if (!offering) return null;
  const title = offering.title;
  const organization = offering.organization;
  const url = window.location.origin + window.location.pathname + "#" + publicLearningPath(id);
  const message = offering.title + " · " + offering.organization + "\n" + url;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied.");
    } catch {
      setStatus("Copy the link from the field below.");
    }
  }
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, text: organization, url });
        setStatus("Share completed.");
      } else {
        await copy();
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setStatus("Sharing unavailable. Copy the link or use email.");
      }
    }
  }
  return (
    <>
      <Button variant="outline" size="sm" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Share class
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} label="Share class">
        <Surface padding="relaxed">
          <Stack gap="standard">
            <Inline justify="between">
              <Typography as="h2" variant="section">Share class</Typography>
              <Button variant="ghost" size="icon" aria-label="Close share dialog" onClick={() => setOpen(false)}>
                <ProductIcon name="close" />
              </Button>
            </Inline>
            <Typography as="p" tone="muted">
              Anyone with the link can view this fictional public offering. Your learning record is not shared.
            </Typography>
            <Field label="Public class link">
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
              <Link
                href={"mailto:?subject=" + encodeURIComponent(offering.title) + "&body=" + encodeURIComponent(message)}
              >
                Email
              </Link>
              <Link href={"sms:?body=" + encodeURIComponent(message)}>Text message</Link>
            </Inline>
            <Button variant="outline" size="sm" aria-expanded={showQr} onClick={() => setShowQr(!showQr)}>
              {showQr ? "Hide QR code" : "Show QR code"}
            </Button>
            {showQr && (
              <ImagePreview
                title="Public class QR code"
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
                caption="Scan with a phone camera to open the public class page. No private learning information is included."
              />
            )}
            {recipients.length > 0 && internal && (
              <Stack gap="compact">
                <Field label="Recommend to another learner">
                  <Select value={recipient} onChange={(event) => setRecipient(event.target.value)}>
                    <option value="">Select a demo recipient</option>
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
                    setStatus(
                      sent ? "Recommendation added to the recipient’s demo notifications." : "Recommendation not sent.",
                    );
                    if (sent) setRecipient("");
                  }}
                >
                  Send recommendation
                </Button>
                <Typography as="p" tone="muted" variant="caption">
                  In-app demonstration only. No external message is sent.
                </Typography>
              </Stack>
            )}
            <Typography as="p" role="status">
              {status}
            </Typography>
          </Stack>
        </Surface>
      </Modal>
    </>
  );
}

export function LearningActions({
  id,
  saved,
  onToggle,
  internal,
  showDetails = true,
}: {
  id: string;
  saved: boolean;
  showDetails?: boolean;
  onToggle: (id: string) => void;
  internal?: InternalLearningShare;
}) {
  if (!publicLearningOffering(id)) return null;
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

export function LearningDiscovery({
  placements,
  saved,
  onToggle,
  offerings,
  internal,
  searchable = false,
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
  goals?: readonly string[];
  preferences?: LearningPreferenceSignals;
  title?: string;
  empty?: string;
}) {
  const [query, setQuery] = useState("");
  const [site, setSite] = useState("");
  const [institution, setInstitution] = useState("");
  const institutions = publicInstitutions().filter((item) =>
    offerings.some((offering) => offering.organization === item.name),
  );
  const sites = [...new Set(offerings.map((offering) => offering.site))].sort();
  const visible = offerings.filter(
    (offering) =>
      (!site || offering.site === site) &&
      (!institution ||
        publicInstitutions().some((item) => item.id === institution && item.name === offering.organization)) &&
      [offering.title, offering.description, offering.organization, offering.site]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <Panel title={title}>
      <Stack>
        {searchable && (
          <Inline align="end">
            <Field label="Find a class">
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search classes" />
            </Field>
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
          </Inline>
        )}
        {visible.length === 0 && (
          <Typography as="p" tone="muted">
            {empty}
          </Typography>
        )}
        {visible.map((offering) => {
          const registered = Object.hasOwn(placements, offering.id);
          const reason = learningRecommendationReason(offering, placements, goals, preferences);
          return (
            <Stack key={offering.id} gap="compact">
              <Typography as="h3" variant="subheading">
                <Link href={"#" + publicLearningPath(offering.id)}>{offering.title}</Link>
              </Typography>
              <Typography as="p" tone="muted">
                <RecordAttribution {...institutionAttribution(offering.organization)} /> · {offering.delivery} ·{" "}
                {learningScheduleLabel(offering)}
              </Typography>
              <Typography as="p">{offering.description}</Typography>
              <Typography as="p" tone="muted">
                {registered
                  ? offering.lessons.every((lesson) => placements[offering.id]?.includes(lesson))
                    ? "Completed"
                    : "Registered"
                  : (reason ?? "Available to explore")}{" "}
                · Free
              </Typography>
              <LearningActions
                id={offering.id}
                saved={saved.includes(offering.id)}
                onToggle={onToggle}
                internal={internal}
              />
            </Stack>
          );
        })}
      </Stack>
    </Panel>
  );
}

/** Public, presentation-only reference landing page. No identity or participation records are exposed to guests. */
export function PublicLearningDetails({
  offering,
  onContinue,
  actionLabel,
  actions,
  registrationAction,
  onReturn,
  website,
}: {
  offering: DemoOffering;
  website?: WebsiteSnapshot;
  onContinue: () => void;
  actionLabel: string;
  actions?: ReactNode;
  registrationAction?: ReactNode;
  onReturn?: () => void;
}) {
  const brand = offeringProfileBrand(offering, website);
  const relationships = publicOfferingRelationships(offering.id);
  const attribution = offeringAttribution(offering, website);
  const related = personalLearningOfferings.filter(
    (item) =>
      item.id !== offering.id &&
      (item.relatedTo?.includes(offering.id) || offering.relatedTo?.includes(item.id)),
  );
  const date = offering.schedule
    ? new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
        new Date(offering.schedule.date + "T12:00:00Z"),
      )
    : undefined;
  const time = (value: string) => {
    const [hour, minute] = value.split(":").map(Number);
    return (hour! % 12 || 12) + ":" + String(minute).padStart(2, "0") + (hour! < 12 ? " AM" : " PM");
  };
  const timeLabel = offering.schedule
    ? time(offering.schedule.start) + " – " + time(offering.schedule.end) + " Pacific"
    : undefined;
  const isWorkshop = offering.experienceProfile === "community-workshop";
  return (
    <PageFrame width="wide" id="main-content">
      <Stack gap="relaxed">
        <RecordLayout
          header={
            <RecordHeader
              title={offering.title}
              eyebrow="Community learning / Class"
              identity={{ kind: "class", imageSrc: brand.imageSrc }}
              presentation="profile"
              breadcrumbs={onReturn && <BackNavigation onBack={onReturn} />}
              coverImageSrc={brand.coverImageSrc}
              coverImageFit={brand.coverImageFit}
              subtitle={<>By <RecordAttribution {...attribution.provider} /></>}
              metadata={[
                { label: "Location", value: <RecordAttribution {...attribution.site} /> },
                { label: "Delivery", value: offering.delivery },
              ]}
            />
          }
          main={
            <Stack gap="relaxed">
              <Panel title="About this class">
                <Stack gap="relaxed">
                  <Typography as="p" variant="reading">{offering.description}</Typography>
                  <Stack gap="compact">
                    <Typography as="h3" variant="subheading">What you'll learn</Typography>
                    <Stack gap="compact" role="list">
                      {offering.lessons.map((lesson) => (
                        <Inline key={lesson} align="start" role="listitem">
                          <ProductIcon name="class" size="compact" />
                          <Typography as="span">{lesson}</Typography>
                        </Inline>
                      ))}
                    </Stack>
                  </Stack>
                  <Typography as="p" tone="muted" variant="caption">
                    {isWorkshop ? "Community workshop" : "Community learning class"} · {offering.lessons.length} {offering.lessons.length === 1 ? "topic" : "topics"}
                  </Typography>
                </Stack>
              </Panel>
              {relationships.faculty.length > 0 && (
                <Panel title="Meet your instructor">
                  <Stack>
                    {relationships.faculty.map((person) => (
                      <Inline key={person.id} align="start">
                        <Avatar name={person.name} />
                        <Stack gap="none">
                          <Typography as="p" variant="subheading"><RecordAttribution name={person.name} href={publicFacultyHref(person.id)} /></Typography>
                          <Typography as="p" tone="muted">{person.role}</Typography>
                          <Typography as="p">{person.biography}</Typography>
                        </Stack>
                      </Inline>
                    ))}
                  </Stack>
                </Panel>
              )}
              {relationships.programs.length > 0 && (
                <Panel title="Part of a program">
                  <Stack>
                    {relationships.programs.map((program) => (
                      <Stack key={program.id} gap="compact">
                        <Typography as="h3" variant="subheading"><RecordAttribution name={program.name} href={publicProgramHref(program.id)} /></Typography>
                        <Typography as="p">{program.description}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Panel>
              )}
            </Stack>
          }
          rail={
            <Panel title="Class registration">
              <Stack gap="relaxed">
                <Stack gap="compact">
                  <Typography as="p" variant="metric">Free</Typography>
                  <Typography as="p" variant="caption" tone="muted">No registration fee</Typography>
                </Stack>
                <RecordFacts
                  columns={1}
                  items={[
                    { label: "When", value: date ?? "Schedule not published" },
                    ...(timeLabel ? [{ label: "Time", value: timeLabel }] : []),
                    { label: "Where", value: <RecordAttribution {...attribution.site} /> },
                    { label: "Format", value: offering.delivery },
                  ]}
                />
                <Inline>{registrationAction ?? <Button onClick={onContinue}>{actionLabel}</Button>}</Inline>
                <Inline>{actions ?? <ShareLearning id={offering.id} />}</Inline>
                <Typography as="p" variant="caption" tone="muted">
                  Demo offering only. This class is not an actual announced event.
                </Typography>
              </Stack>
            </Panel>
          }
          railLabel="Registration and schedule"
        />
        {related.length > 0 && (
          <Panel title="You might also like">
            <Grid columns={2}>
              {related.map((item) => (
                <EntityCard
                  key={item.id}
                  title={item.title}
                  subtitle={item.organization}
                  meta={item.delivery + " · Free"}
                  href={"#" + publicLearningPath(item.id)}
                  leading={<Avatar name={item.title} shape="square" fallbackIcon="class" />}
                  openLabel="Explore class"
                >
                  {item.description}
                </EntityCard>
              ))}
            </Grid>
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
}: {
  placements: EcosystemState;
  profile?: ParticipantProfile;
  saved: readonly string[];
  onToggle: (id: string) => void;
  internal?: InternalLearningShare;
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
        <Field label="Explore a collection">
          <Select value={selected} onChange={(event) => setSelected(event.target.value)}>
            <option value="">Choose a collection</option>
            {collections.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </Select>
        </Field>
        {active ? (
          <Stack>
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
              goals={profile?.goals}
              preferences={profile}
              offerings={collectionOfferings(active.id)}
              title={active.title}
            />
          </Stack>
        ) : (
          <Stack gap="compact">
            {collections.map((item) => (
              <Button key={item.id} variant="outline" onClick={() => setSelected(item.id)}>
                {item.title}
              </Button>
            ))}
          </Stack>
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
        {suggestions.map(({ event, reason }) => (
          <Stack key={event.id} gap="compact">
            <Link href={"#" + communityEventPath(event.id)}>{event.title}</Link>
            <Typography as="p" tone="muted">
              {event.date} · {event.start} Pacific · {event.location}
            </Typography>
            <Typography as="p">{reason ?? "Available to explore"}</Typography>
          </Stack>
        ))}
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
  const site = kind === "site" ? publicLearningSite(id) : undefined;
  const institution = kind === "site" ? site?.institution : publicInstitution(id);
  const profile = institution && publicCommunityProfile(institution.id, site?.id, events);
  if (!institution || !profile || (kind === "site" && !site))
    return <NotFoundPage message="Public community profile unavailable." onReturn={onReturn} />;
  const follow = follows?.find((row) => row.id === institution.id);
  const announcements = publicInstitutionAnnouncements(institution.id);
  const brand = site ? siteProfileBrand(site.id, website) : institutionProfileBrand(institution.id);
  const institutionBrand = institutionProfileBrand(institution.id);
  const offerings = site?.offerings ?? institution.offerings;
  const sites = [
    ...new Map(
      institution.offerings.flatMap((offering) => {
        const href = publicLearningSiteHref(offering);
        return href ? [[href, offering.site] as const] : [];
      }),
    ),
  ];
  const learning = (
    <Panel title="Explore classes">
      <Stack gap="relaxed">
        {offerings.map((offering) => (
          <Stack key={offering.id} gap="compact">
            <Typography as="h3" variant="subheading">
              <Link variant="entity" href={"#" + publicLearningPath(offering.id)}>
                {offering.title}
              </Link>
            </Typography>
            <Typography as="p">{offering.description}</Typography>
            <Typography as="p" tone="muted">
              {site ? (
                offering.site
              ) : (
                <RecordAttribution name={offering.site} href={publicLearningSiteHref(offering)} />
              )}
              {" · "}
              {learningScheduleLabel(offering)} · {offering.delivery}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Panel>
  );
  const facultyPanel = (
    <Panel title="Faculty and educators">
      {profile.faculty.length ? (
        <Grid columns={profile.faculty.length > 1 ? 2 : 1}>
          {profile.faculty.map((person) => (
            <EntityCard
              key={person.id}
              title={person.name}
              subtitle={person.role}
              href={publicFacultyHref(person.id)}
              leading={<Avatar name={person.name} />}
              openLabel="View profile"
            >
              {person.biography}
            </EntityCard>
          ))}
        </Grid>
      ) : (
        <EmptyState
          title="No published faculty profiles"
          description="Explore the learning catalog for available classes."
        />
      )}
    </Panel>
  );
  const programsPanel = (
    <Panel title="Programs">
      {profile.programs.length ? (
        <Grid columns={profile.programs.length > 1 ? 2 : 1}>
          {profile.programs.map((program) => (
            <EntityCard
              key={program.id}
              title={program.name}
              subtitle="Community learning program"
              href={publicProgramHref(program.id)}
              openLabel="Explore program"
            >
              {program.description}
            </EntityCard>
          ))}
        </Grid>
      ) : (
        <EmptyState title="No published programs" description="Individual classes may still be available." />
      )}
    </Panel>
  );
  const sitesPanel =
    !site && sites.length > 0 ? (
      <Panel title="Learning sites">
        <Stack>
          {sites.map(([href, name]) => (
            <Typography key={href} as="p">
              <RecordAttribution name={name} href={href} />
            </Typography>
          ))}
        </Stack>
      </Panel>
    ) : undefined;
  const eventsPanel = (
    <Panel title="Public events">
      <Stack>
        {profile.events.length ? (
          profile.events.map((event) => (
            <Stack key={event.id} gap="compact">
              <Link variant="entity" href={"#" + publicEventPath(event.id)}>
                {event.title}
              </Link>
              <Typography as="p" tone="muted">
                {event.date} · {event.start}–{event.end} Pacific · {event.location}
              </Typography>
              <Typography as="p">{event.description}</Typography>
            </Stack>
          ))
        ) : (
          <EmptyState
            title="No public events listed"
            description="Explore classes or return when new events are published."
          />
        )}
      </Stack>
    </Panel>
  );
  const about = (
    <Panel title={site ? "About this site" : "About this institution"}>
      <Stack>
        {brand.welcomeMessage && (
          <Typography as="p" variant="reading">
            {brand.welcomeMessage}
          </Typography>
        )}
        <Typography as="p" variant="reading">
          {brand.about ?? profile.editorial?.about ?? institution.kind}
        </Typography>
        {profile.editorial?.community && <Typography as="p">{profile.editorial.community}</Typography>}
      </Stack>
    </Panel>
  );
  const relationship = (
    <>
      {!site && follow && onFollowChange && (
        <Panel title="Your relationship">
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
          </Stack>
        </Panel>
      )}
    </>
  );
  const news = (
    <>
      {!site && announcements.length > 0 && (
        <Panel title="Announcements">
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
        </Panel>
      )}
    </>
  );
  return (
    <PageFrame width="wide" id="main-content">
      <RecordLayout
        header={
          <RecordHeader
            eyebrow={site ? "Community learning / Site" : "Community learning / Institution"}
            title={site?.name ?? institution.name}
            subtitle={
              site ? (
                <>
                  Provided by{" "}
                  <RecordAttribution
                    name={institution.name}
                    href={publicInstitutionHref(institution.name)}
                    imageSrc={institutionBrand.imageSrc}
                  />
                </>
              ) : (
                institution.kind
              )
            }
            identity={{ kind: site ? "site" : "organization", imageSrc: brand.imageSrc }}
            coverImageSrc={brand.coverImageSrc}
            coverImageFit={brand.coverImageFit}
            presentation="profile"
            breadcrumbs={<BackNavigation onBack={onReturn} />}
            metadata={[
              { label: "Public classes", value: String(offerings.length) },
              { label: "Public programs", value: String(profile.programs.length) },
            ]}
            actions={
              !site && onFollowChange && (
                <Button
                  variant={follow ? "outline" : undefined}
                  onClick={() => onFollowChange(institution.id, follow ? "unfollow" : "follow")}
                >
                  {follow ? "Unfollow institution" : "Follow institution"}
                </Button>
              )
            }
          />
        }
        main={
          <Stack gap="relaxed">
            <Typography as="p" variant="caption" tone="muted">
              Demo profile. Following does not imply affiliation, enrollment or access.
            </Typography>
            <ContentTabs
              label="Community profile sections"
              selected={tab}
              onChange={setTab}
              tabs={[
                {
                  id: "overview",
                  label: "Overview",
                  content: (
                    <Stack gap="relaxed">
                      {learning}
                      {news}
                      {relationship}
                      {profile.programs.length > 0 && programsPanel}
                      {profile.faculty.length > 0 && facultyPanel}
                      {sitesPanel}
                      {profile.events.length > 0 && eventsPanel}
                      {about}
                    </Stack>
                  ),
                },
                {
                  id: "learning",
                  label: "Learning",
                  content: (
                    <Stack gap="relaxed">
                      {learning}
                      {programsPanel}
                    </Stack>
                  ),
                },
                { id: "faculty", label: "Faculty", content: facultyPanel },
                { id: "events", label: "Events", content: eventsPanel },
                ...(!site && sitesPanel ? [{ id: "sites", label: "Sites", content: sitesPanel }] : []),
                { id: "about", label: "About", content: about },
              ]}
            />
          </Stack>
        }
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
    return (
      <PersonProfilePage
        eyebrow="Community learning / Faculty"
        state={{
          kind: "ready",
          profile: {
            name: person.name,
            subtitle: person.role,
            biography: person.biography,
            expertise: person.expertise,
            headerMetadata: [
              {
                label: "Institution",
                value: <RecordAttribution {...institutionAttribution(person.institution.name)} />,
              },
            ],
            facts: [
              { label: "Profile", value: "Fictional reference educator" },
              {
                label: "Learning site",
                value: <RecordAttribution name={person.site.name} href={"#/community/sites/" + person.site.id} />,
              },
            ],
            portfolio: person.offerings.map((offering) => ({
              id: offering.id,
              title: offering.title,
              detail: offering.delivery,
              href: "#" + publicLearningPath(offering.id),
              openAllowed: true,
            })),
          },
        }}
        breadcrumbs={<BackNavigation onBack={onReturn} />}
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
            { label: "Program", value: "Fictional reference program" },
            {
              label: "Learning site",
              value: <RecordAttribution name={program.site.name} href={"#/community/sites/" + program.site.id} />,
            },
          ],
          offerings: {
            rows: program.offerings.map((offering) => ({
              id: offering.id,
              name: offering.title,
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
              role: person.role,
              openAllowed: true,
              href: publicFacultyHref(person.id),
            })),
          },
        },
      }}
      breadcrumbs={<BackNavigation onBack={onReturn} />}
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
  const [tab, setTab] = useState("overview");
  const event = publicEvents(events).find((item) => item.id === id);
  if (!event) return <NotFoundPage message="Public event unavailable." onReturn={onReturn} />;
  const site = event.publicSiteId ? publicLearningSite(event.publicSiteId) : undefined;
  return (
    <EventProfilePage
      selectedTab={tab}
      onTabChange={setTab}
      state={{
        kind: "ready",
        record: {
          name: event.title,
          subtitle: event.type,
          description: event.description,
          headerMetadata: site
            ? [
                {
                  label: "Hosting site",
                  value: <RecordAttribution name={site.name} href={"#/community/sites/" + site.id} />,
                },
              ]
            : [],
          facts: [
            { label: "Date", value: event.date },
            { label: "Time", value: event.start + "–" + event.end + " Pacific" },
            { label: "Location", value: event.location },
          ],
        },
      }}
      breadcrumbs={<BackNavigation onBack={onReturn} />}
      actions={<Button onClick={onContinue}>Sign in to register</Button>}
    />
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
