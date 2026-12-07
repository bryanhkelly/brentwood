import { useState, type ReactNode } from "react";
import {
  Button,
  Field,
  Inline,
  Input,
  ImagePreview,
  Select,
  Link,
  Notice,
  Panel,
  PageFrame,
  RecordHeader,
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
} from "./ecosystem-state";
import { publicLinkQrImage } from "./public-link-qr";
import { collectionOfferings, collectionSuggestions, collectionProgress, discoverCommunityEvents } from "./community-discovery";
import { communityEventPath } from "./routes";
import { institutionProfileBrand, offeringProfileBrand, siteProfileBrand } from "./profile-brand";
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
  const recipients = internal && learningSharePeople.some((person) => person.id === internal.sender)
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
    <Stack gap="compact">
      <Button variant="outline" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
        Share class
      </Button>
      {open && (
        <Panel title="Share class">
          <Stack gap="compact">
            <Typography as="p" tone="muted">
              Anyone with the link can view this fictional public offering. Your learning record is not shared.
            </Typography>
            <Field label="Public class link">
              <Input value={url} readOnly onFocus={(event) => event.currentTarget.select()} />
            </Field>
            <Inline>
              <Button variant="outline" size="sm" onClick={() => void copy()}>Copy link</Button>
              {typeof navigator.share === "function" && (
                <Button variant="outline" size="sm" onClick={() => void share()}>Share using device</Button>
              )}
              <Link href={"mailto:?subject=" + encodeURIComponent(offering.title) + "&body=" + encodeURIComponent(message)}>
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
                  return src ? { kind: "ready" as const, src } : { kind: "unavailable" as const, message: "This URL is too long for the local QR preview. Copy the link instead." };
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
                      <option key={person.id} value={person.id}>{person.label}</option>
                    ))}
                  </Select>
                </Field>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!recipients.some((person) => person.id === recipient)}
                  onClick={() => {
                    const sent = internal.onSend(id, recipient);
                    setStatus(sent ? "Recommendation added to the recipient’s demo notifications." : "Recommendation not sent.");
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
        </Panel>
      )}
    </Stack>
  );
}

export function LearningActions({
  id,
  saved,
  onToggle,
  internal,
}: {
  id: string;
  saved: boolean;
  onToggle: (id: string) => void;
  internal?: InternalLearningShare;
}) {
  if (!publicLearningOffering(id)) return null;
  return (
    <Stack gap="compact">
      <Inline>
        <Button variant="outline" size="sm" aria-pressed={saved} onClick={() => onToggle(id)}>
          {saved ? "Saved" : "Save for later"}
        </Button>
        <Link href={"#" + publicLearningPath(id)}>View class details</Link>
      </Inline>
      <ShareLearning id={id} internal={internal} />
    </Stack>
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
  const sites = [...new Set(offerings.map((offering) => offering.site))].sort();
  const visible = offerings.filter((offering) =>
    (!site || offering.site === site) &&
    [offering.title, offering.description, offering.organization, offering.site].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <Panel title={title}>
      <Stack>
        {searchable && (
          <Inline align="end">
            <Field label="Find a class">
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search classes" />
            </Field>
            <Field label="Learning site">
              <Select value={site} onChange={(event) => setSite(event.target.value)}>
                <option value="">All available sites</option>
                {sites.map((name) => <option key={name} value={name}>{name}</option>)}
              </Select>
            </Field>
          </Inline>
        )}
        {visible.length === 0 && <Typography as="p" tone="muted">{empty}</Typography>}
        {visible.map((offering) => {
          const registered = Object.hasOwn(placements, offering.id);
          const reason = learningRecommendationReason(offering, placements, goals, preferences);
          return (
            <Stack key={offering.id} gap="compact">
              <Typography as="h3" variant="subheading">
                <Link href={"#" + publicLearningPath(offering.id)}>{offering.title}</Link>
              </Typography>
              <Typography as="p" tone="muted">
                <RecordAttribution name={offering.organization} href={publicInstitutionHref(offering.organization)} imageSrc={offeringProfileBrand(offering).institutionImageSrc} /> · {offering.delivery} · {learningScheduleLabel(offering)}
              </Typography>
              <Typography as="p">{offering.description}</Typography>
              <Typography as="p" tone="muted">
                {registered
                  ? offering.lessons.every((lesson) => placements[offering.id]?.includes(lesson))
                    ? "Completed"
                    : "Registered"
                  : reason ?? "Available to explore"} · Free
              </Typography>
              <LearningActions id={offering.id} saved={saved.includes(offering.id)} onToggle={onToggle} internal={internal} />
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
  website,
}: {
  offering: DemoOffering;
  website?: WebsiteSnapshot;
  onContinue: () => void;
  actionLabel: string;
  actions?: ReactNode;
  registrationAction?: ReactNode;
}) {
  const brand = offeringProfileBrand(offering, website);
  return (
    <PageFrame width="reading">
      <Stack gap="relaxed">
      <RecordHeader
        title={offering.title}
        eyebrow="Community learning / Class"
        identity={{ kind: "class", imageSrc: brand.imageSrc }}
        presentation="profile"
        coverImageSrc={brand.coverImageSrc}
        coverImageFit={brand.coverImageFit}
        subtitle={<>By <RecordAttribution name={offering.organization} href={publicInstitutionHref(offering.organization)} imageSrc={brand.institutionImageSrc} /></>}
        metadata={[
          {
          label: "Location",
          value: <RecordAttribution name={offering.site} href={publicLearningSiteHref(offering)} imageSrc={brand.siteImageSrc} />,
        },
          { label: "Delivery", value: offering.delivery },
        ]}
      />
      <Panel title="Class details">
        <Stack>
          <Notice>Fictional reference offering. This is not an actual announced class.</Notice>
          <Typography as="p">{offering.description}</Typography>
          <Typography as="p">{learningScheduleLabel(offering)} · {offering.delivery} · Free</Typography>
          {registrationAction ?? <Button onClick={onContinue}>{actionLabel}</Button>}
          {actions ?? <ShareLearning id={offering.id} />}
        </Stack>
      </Panel>
      {personalLearningOfferings.filter((item) => item.id !== offering.id &&
        (item.relatedTo?.includes(offering.id) || offering.relatedTo?.includes(item.id))).length > 0 && (
        <Panel title="Related classes">
          <Stack>
            {personalLearningOfferings.filter((item) => item.id !== offering.id &&
              (item.relatedTo?.includes(offering.id) || offering.relatedTo?.includes(item.id))).map((item) => (
                <Link key={item.id} href={"#" + publicLearningPath(item.id)}>{item.title}</Link>
              ))}
          </Stack>
        </Panel>
      )}
      </Stack>
    </PageFrame>
  );
}

export function LearningCollections({ placements, profile, saved, onToggle, internal }: {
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
    <Panel title="Curated learning collections" description="Optional groups of public classes to explore at your own pace. No required sequence or credential.">
      <Stack>
        <Field label="Explore a collection">
          <Select value={selected} onChange={(event) => setSelected(event.target.value)}>
            <option value="">Choose a collection</option>
            {collections.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </Select>
        </Field>
        {active ? (
          <Stack>
            <Typography as="p">{active.description}</Typography>
            <Typography as="p" tone="muted">{collectionProgress(active.id, placements).completed} of {collectionProgress(active.id, placements).total} classes completed</Typography>
            <LearningDiscovery placements={placements} saved={saved} onToggle={onToggle} internal={internal}
              goals={profile?.goals} preferences={profile} offerings={collectionOfferings(active.id)} title={active.title} />
          </Stack>
        ) : (
          <Stack gap="compact">
            {collections.map((item) => <Button key={item.id} variant="outline" onClick={() => setSelected(item.id)}>{item.title}</Button>)}
          </Stack>
        )}
      </Stack>
    </Panel>
  );
}

export function CommunityDiscovery({ events, persona, profile, date }: {
  events: readonly CommunityEvent[];
  persona: Persona;
  profile?: ParticipantProfile;
  date: string;
}) {
  const suggestions = discoverCommunityEvents(events, persona, date, profile);
  return (
    <Panel title="Discover community events" description="Upcoming events you can attend, separate from your registered schedule.">
      <Stack>
        {!suggestions.length && <Typography as="p" tone="muted">No additional published events are available.</Typography>}
        {suggestions.map(({ event, reason }) => (
          <Stack key={event.id} gap="compact">
            <Link href={"#" + communityEventPath(event.id)}>{event.title}</Link>
            <Typography as="p" tone="muted">{event.date} · {event.start} Pacific · {event.location}</Typography>
            <Typography as="p">{reason ?? "Available to explore"}</Typography>
          </Stack>
        ))}
      </Stack>
    </Panel>
  );
}

/** Public read-only profiles share the same anatomy and expose only public relationships. */
export function PublicInstitutionProfile({
  id,
  onReturn,
  kind = "institution",
  website,
}: {
  id: string;
  onReturn: () => void;
  kind?: "institution" | "site";
  website?: WebsiteSnapshot;
}) {
  const site = kind === "site" ? publicLearningSite(id) : undefined;
  const institution = kind === "site" ? site?.institution : publicInstitution(id);
  if (!institution || (kind === "site" && !site))
    return <NotFoundPage message="Public community profile unavailable." onReturn={onReturn} />;
  const brand = site ? siteProfileBrand(site.id, website) : institutionProfileBrand(institution.id);
  const institutionBrand = institutionProfileBrand(institution.id);
  const offerings = site?.offerings ?? institution.offerings;
  const sites = [...new Map(
    institution.offerings.flatMap((offering) => {
      const href = publicLearningSiteHref(offering);
      return href ? [[href, offering.site] as const] : [];
    }),
  )];
  return (
    <PageFrame width="wide">
      <Stack gap="relaxed">
        <RecordHeader
          eyebrow={site ? "Community learning / Site" : "Community learning / Institution"}
          title={site?.name ?? institution.name}
          subtitle={
            site ? (
              <>Provided by <RecordAttribution name={institution.name} href={publicInstitutionHref(institution.name)} imageSrc={institutionBrand.imageSrc} /></>
            ) : (
              institution.kind
            )
          }
          identity={{ kind: site ? "site" : "organization", imageSrc: brand.imageSrc }}
          coverImageSrc={brand.coverImageSrc}
          coverImageFit={brand.coverImageFit}
          presentation="profile"
          actions={<Button variant="outline" onClick={onReturn}>Return</Button>}
        />
        <Notice>Fictional reference profile and offerings. No affiliation or enrollment is implied.</Notice>
        {brand.about && (
          <Panel title="About this site">
            <Stack>
              {brand.welcomeMessage && <Typography as="p" variant="reading">{brand.welcomeMessage}</Typography>}
              <Typography as="p">{brand.about}</Typography>
            </Stack>
          </Panel>
        )}
        <Panel title="Explore classes">
          <Stack gap="relaxed">
            {offerings.map((offering) => (
              <Stack key={offering.id} gap="compact">
                <Typography as="h3" variant="subheading">
                  <Link variant="entity" href={"#" + publicLearningPath(offering.id)}>{offering.title}</Link>
                </Typography>
                <Typography as="p">{offering.description}</Typography>
                <Typography as="p" tone="muted">
                  {site ? offering.site : <RecordAttribution name={offering.site} href={publicLearningSiteHref(offering)} />}
                  {" · "}{learningScheduleLabel(offering)} · {offering.delivery}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Panel>
        {!site && sites.length > 0 && (
          <Panel title="Learning sites">
            <Stack>
              {sites.map(([href, name]) => (
                <Typography key={href} as="p"><RecordAttribution name={name} href={href} /></Typography>
              ))}
            </Stack>
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}
