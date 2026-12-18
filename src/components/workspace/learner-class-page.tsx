import { Link } from "../ui/link";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { Tooltip } from "../ui/tooltip";
import { useId, useRef, useEffect, useLayoutEffect, useState, type ComponentProps, type ReactNode } from "react";
import { Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { RecordHeader, type RecordFact } from "./record-layout";
import { ContentTabs, type ContentTab } from "./content-tabs";
import { DashboardProgress } from "./dashboard-widgets";
import { LearningActivityList, type LearningActivityItem } from "./education-records";
import { InstructionalMedia } from "./instructional-media";
import { InstructionalKnowledgeCheck } from "./instructional-knowledge-check";
import { EmbeddedExperience, ExternalSessionCard } from "./external-integration";
import { Notice } from "./notice";
import { Avatar, Panel } from "./workspace-panel";
import { Button } from "../ui/button";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { RailLayout } from "./rail-layout";

type MediaProps = Omit<ComponentProps<typeof InstructionalMedia>, "presentation" | "controls" | "showTitle">;

export type LearnerClassDelivery =
  | {
      kind: "recorded";
      media: MediaProps;
      /** Optional canonical checkpoints sharing this recording's native player and timeline. */
      knowledgeCheck?: Omit<ComponentProps<typeof InstructionalKnowledgeCheck>, "media">;
    }
  | { kind: "synchronized"; media: MediaProps; detail: string; actions?: ReactNode }
  | {
      kind: "live";
      session: ComponentProps<typeof ExternalSessionCard>;
      embedded?: ComponentProps<typeof EmbeddedExperience>;
    }
  | { kind: "independent" | "in-person" | "completed"; title: string; detail: string; actions?: ReactNode };

export type LearnerClassPageProps = PageFrameOptions & {
  state:
    | { kind: "loading" }
    | { kind: "error"; message: string }
    | { kind: "restricted"; message: string }
    | {
        kind: "ready";
        title: string;
        description: string;
        imageSrc?: string;
        /** Authorized banner and accent, the same ones the public class page shows. */
        coverImageSrc?: string;
        coverImageFit?: "cover" | "contain";
        coverFocalPoint?: { x: number; y: number };
        brandAccent?: string;
        headerMetadata?: readonly RecordFact[];
        instructors: readonly {
          id: string;
          name: string;
          detail?: string;
          photoSrc?: string;
          profileAllowed?: boolean;
          profileHref?: string;
          /** Owner supplies an authorized private conversation destination, when available. */
          messageHref?: string;
          /** Contextual communication is preferred when the owner provides a panel action. */
          messageAllowed?: boolean;
        }[];
        /** The current session and its delivery. Omit both for a Class workspace without a session player. */
        session?: { title: string; detail?: string; description?: string };
        delivery?: LearnerClassDelivery;
        /** Owner-selected virtual session content, rendered only for live delivery. */
        liveClassroom?: ReactNode;
        sessionActions?: ReactNode;
        /** Additional contextual tools supplied by the application, not inferred by the page. */
        lessonTools?: ReactNode;
        activities: readonly LearningActivityItem[];
        /** Owner-resolved presentation only; never grants or revokes business permissions. */
        experiencePresentation?: "participation" | "instructional";
        selectedActivityId?: string;
        progress?: { label: string; value: number; max: number; description?: string };
        tabs: readonly ContentTab[];
        selectedTab: string;
        /** Retained for caller compatibility. Session delivery now remains above the single tab bar. */
        sessionTabId?: string;
        actions?: ReactNode;
        /** Class-scoped connections and report links shown between the header and the Class content. */
        related?: ReactNode;
        /** Accessible name of the Class content tabs; defaults to "Class content". */
        tabsLabel?: string;
      };
  /** Controlled by the workspace owner; retains all authorized Class tabs and activity access. */
  focused?: boolean;
  onRetry?: () => void;
  onSelectActivity?: (id: string) => void;
  onOpenInstructor?: (id: string) => void;
  onMessageInstructor?: (id: string) => void;
  onGetHelp?: () => void;
  onTabChange: (id: string) => void;
};

function Delivery({ delivery }: { delivery: LearnerClassDelivery }) {
  switch (delivery.kind) {
    case "recorded":
      return delivery.knowledgeCheck ? (
        <InstructionalKnowledgeCheck
          media={{ ...delivery.media, presentation: "learning", showTitle: false }}
          {...delivery.knowledgeCheck}
        />
      ) : (
        <InstructionalMedia {...delivery.media} presentation="learning" showTitle={false} />
      );
    case "synchronized":
      return (
        <Stack>
          <Notice tone="info">{delivery.detail}</Notice>
          <InstructionalMedia {...delivery.media} presentation="learning" controls={false} showTitle={false} />
          {delivery.actions}
        </Stack>
      );
    case "live":
      return (
        <Stack>
          <ExternalSessionCard {...delivery.session} />
          {delivery.embedded && <EmbeddedExperience {...delivery.embedded} />}
        </Stack>
      );
    default:
      return (
        <Surface tone="panel" padding="standard">
          <Stack>
            <Typography as="h3" variant="subheading">
              {delivery.title}
            </Typography>
            <Typography as="p">{delivery.detail}</Typography>
            {delivery.actions}
          </Stack>
        </Surface>
      );
  }
}

/** Canonical learner presentation. The owner supplies authorized data, media
 * sources, observed progress, capability-gated actions and tab content. */
export function LearnerClassPage({
  state,
  focused = false,
  onRetry,
  onSelectActivity,
  onTabChange,
  onOpenInstructor,
  onMessageInstructor,
  onGetHelp,
  frameId = "main-content",
}: LearnerClassPageProps) {
  const titleId = useId();
  const outlineId = useId();
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [chaptersHidden, setChaptersHidden] = useState(false);
  const mediaAnchor = useRef<HTMLDivElement>(null);
  const mediaContainer = useRef<HTMLDivElement>(null);
  const [toolsHidden, setToolsHidden] = useState(false);
  const sessionHeading = useRef<HTMLHeadingElement>(null);
  const requestedActivity = useRef<string | undefined>(undefined);
  const selectedActivityId = state.kind === "ready" ? state.selectedActivityId : undefined;
  useLayoutEffect(() => {
    if (selectedActivityId !== undefined && requestedActivity.current === selectedActivityId) {
      requestedActivity.current = undefined;
      sessionHeading.current?.focus();
    }
  }, [selectedActivityId]);
  const participation = state.kind === "ready" && state.experiencePresentation === "participation";
  const activityOutline = state.kind === "ready" && state.activities.length > 0;
  const live = state.kind === "ready" && state.delivery?.kind === "live";
  const hasTools = activityOutline || (state.kind === "ready" && !!state.lessonTools);
  const activities = state.kind === "ready" ? state.activities : [];
  const videoFocus = focused && state.kind === "ready" && state.delivery?.kind === "recorded" && !participation;
  const readyRecording =
    state.kind === "ready" && state.delivery?.kind === "recorded" && state.delivery.media.state.kind === "ready";
  const toolsVisible = live || (videoFocus ? !chaptersHidden : focused ? outlineOpen : !toolsHidden);
  const playerContext = JSON.stringify([selectedActivityId, videoFocus, live, readyRecording]);
  const [player, setPlayer] = useState({ context: playerContext, above: false, dismissed: false });
  /**
   * The unpinned player's height (video with its chapters and transcript). While pinned, the anchor keeps it, so
   * the page does not shorten, clamp the scroll position and unpin the player again.
   */
  const [footprint, setFootprint] = useState(0);
  if (player.context !== playerContext) {
    setPlayer({ context: playerContext, above: false, dismissed: false });
  }
  useEffect(() => {
    const anchor = mediaAnchor.current;
    if (!videoFocus || live || !readyRecording || !anchor) return;
    const header = anchor.closest("[data-product-shell]")?.querySelector("[data-product-context]")?.closest("header");
    let frame = 0;
    function update() {
      frame = 0;
      if (!anchor) return;
      const container = mediaContainer.current;
      if (container && container.dataset.miniPlayer !== "true") {
        const height = container.getBoundingClientRect().height;
        setFootprint((previous) => (Math.abs(previous - height) < 1 ? previous : height));
      }
      const rect = anchor.getBoundingClientRect();
      if (rect.height <= 0) return;
      const top = header && getComputedStyle(header).position === "sticky" ? header.getBoundingClientRect().bottom : 0;
      const hiddenFraction = (Math.max(0, top) - rect.top) / rect.height;
      setPlayer((previous) => {
        if (previous.context !== playerContext) return previous;
        // Hysteresis prevents flicker at the transition boundary. The anchor retains its full-size footprint.
        const above = hiddenFraction >= (previous.above ? 0.4 : 0.5);
        const dismissed = above && previous.dismissed;
        return above === previous.above && dismissed === previous.dismissed
          ? previous
          : { ...previous, above, dismissed };
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(anchor);
    if (mediaContainer.current) observer.observe(mediaContainer.current);
    if (header) observer.observe(header);
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [videoFocus, live, readyRecording, playerContext]);
  const pinned =
    videoFocus && !live && readyRecording && player.context === playerContext && player.above && !player.dismissed;
  const selectedIndex = activities.findIndex((item) => item.id === selectedActivityId);
  const previousActivity = selectedIndex > 0 ? activities[selectedIndex - 1] : undefined;
  const nextActivity = selectedIndex >= 0 ? activities[selectedIndex + 1] : undefined;
  function openActivity(id: string) {
    if (id !== selectedActivityId) requestedActivity.current = id;
    onSelectActivity?.(id);
  }
  const instructorIdentity =
    state.kind === "ready" && !focused && state.instructors.length > 0 ? (
      <Inline gap="standard">
        {state.instructors.map((instructor) => (
          <Inline key={instructor.id}>
            <Inline wrap={false}>
              {instructor.profileAllowed && instructor.profileHref ? (
                <Link variant="entity" href={instructor.profileHref} aria-label={"View profile for " + instructor.name}>
                  <Avatar name={instructor.name} photoSrc={instructor.photoSrc} />
                </Link>
              ) : (
                <Avatar name={instructor.name} photoSrc={instructor.photoSrc} />
              )}
              <Stack gap="none">
                {instructor.profileAllowed && instructor.profileHref ? (
                  <Link variant="entity" href={instructor.profileHref}>
                    {instructor.name}
                  </Link>
                ) : (
                  <Typography as="p" variant="body" weight="strong">
                    {instructor.name}
                  </Typography>
                )}
                {instructor.detail && (
                  <Typography as="p" variant="caption" tone="muted">
                    {instructor.detail}
                  </Typography>
                )}
              </Stack>
            </Inline>
            {instructor.messageAllowed && onMessageInstructor ? (
              <Tooltip content={"Message " + instructor.name} describe={false}>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={"Message " + instructor.name}
                  onClick={() => onMessageInstructor(instructor.id)}
                >
                  <MessageCircle aria-hidden="true" />
                </Button>
              </Tooltip>
            ) : instructor.messageHref ? (
              <Tooltip content={"Message " + instructor.name} describe={false}>
                <Button variant="ghost" size="icon" asChild>
                  <a href={instructor.messageHref} aria-label={"Message " + instructor.name}>
                    <MessageCircle aria-hidden="true" />
                  </a>
                </Button>
              </Tooltip>
            ) : null}
            {instructor.profileAllowed && !instructor.profileHref && onOpenInstructor && (
              <Button variant="ghost" size="sm" onClick={() => onOpenInstructor(instructor.id)}>
                View profile<span className="sr-only"> {instructor.name}</span>
              </Button>
            )}
          </Inline>
        ))}
      </Inline>
    ) : null;
  const headerActions =
    state.kind === "ready" && (instructorIdentity || state.actions || onGetHelp) ? (
      <Stack gap="compact" align="end">
        {instructorIdentity}
        <Inline justify="end">
          {state.actions}
          {onGetHelp && (
            <Button size="lg" onClick={onGetHelp}>
              Get help
            </Button>
          )}
        </Inline>
      </Stack>
    ) : undefined;
  const sessionContent =
    state.kind === "ready" && state.session && state.delivery ? (
      <>
        <Inline justify="between" align="center">
          <Inline gap="standard" align="center">
            <h2
              ref={sessionHeading}
              tabIndex={-1}
              data-type="section"
              className="v7-type text-balance v7-focus-unbordered"
            >
              {state.session.title}
            </h2>
            {state.session.detail && (
              <Typography as="p" variant="caption" tone="muted">
                {state.session.detail}
              </Typography>
            )}
          </Inline>
          {activityOutline && !live && (
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={toolsVisible}
              aria-controls={outlineId}
              onClick={() =>
                videoFocus
                  ? setChaptersHidden(!chaptersHidden)
                  : focused
                    ? setOutlineOpen(!outlineOpen)
                    : setToolsHidden(!toolsHidden)
              }
            >
              {toolsVisible ? "Hide class outline" : "Show class outline"}
            </Button>
          )}
        </Inline>
        <div
          ref={mediaAnchor}
          data-recording-anchor=""
          className={readyRecording && !live ? "aspect-video" : undefined}
          style={pinned && footprint ? { minHeight: footprint } : undefined}
        >
          <div
            ref={mediaContainer}
            data-mini-player={pinned ? "true" : undefined}
            className={
              pinned
                ? "fixed bottom-[calc(1rem+var(--mobile-navigation-reserve,0px))] end-4 z-40 w-[min(22rem,calc(100vw-2rem))] border border-border bg-card shadow-lg"
                : undefined
            }
          >
            {pinned && (
              <Inline justify="between" align="center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => mediaAnchor.current?.scrollIntoView({ block: "center" })}
                >
                  Expand player
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    mediaContainer.current?.querySelector("video")?.pause();
                    setPlayer((previous) => ({ ...previous, dismissed: true }));
                  }}
                >
                  Dismiss player
                </Button>
              </Inline>
            )}
            {live && state.liveClassroom ? state.liveClassroom : <Delivery delivery={state.delivery} />}
          </div>
        </div>
        {state.session.description && (
          <Typography as="p" variant="reading">
            {state.session.description}
          </Typography>
        )}
        {(state.sessionActions || (activityOutline && onSelectActivity)) && (
          <Inline justify="between">
            {activityOutline && onSelectActivity && (
              <Inline>
                <Tooltip content="Previous activity" describe={false}>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Previous activity"
                    disabled={!previousActivity?.openAllowed || previousActivity.state === "locked"}
                    onClick={() => previousActivity && openActivity(previousActivity.id)}
                  >
                    <ChevronLeft aria-hidden="true" />
                  </Button>
                </Tooltip>
                <Typography as="span" variant="caption" tone="muted">
                  {selectedIndex >= 0 ? selectedIndex + 1 : 0} / {activities.length}
                </Typography>
                <Tooltip content="Next activity" describe={false}>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Next activity"
                    disabled={!nextActivity?.openAllowed || nextActivity.state === "locked"}
                    onClick={() => nextActivity && openActivity(nextActivity.id)}
                  >
                    <ChevronRight aria-hidden="true" />
                  </Button>
                </Tooltip>
              </Inline>
            )}
            {state.sessionActions && (
              <Inline className="ms-auto" justify="end">
                {state.sessionActions}
              </Inline>
            )}
          </Inline>
        )}
      </>
    ) : null;
  return (
    <PageFrame
      id={frameId}
      width={videoFocus || (live && focused) ? "dashboard" : focused ? "reading" : "wide"}
      aria-labelledby={titleId}
    >
      {state.kind === "ready" ? (
        focused ? (
          <PageHeader presentation="focused" titleId={titleId} title={state.title} actions={headerActions} />
        ) : (
          <RecordHeader
            presentation="profile"
            coverImageSrc={state.coverImageSrc}
            coverImageFit={state.coverImageFit}
            coverFocalPoint={state.coverFocalPoint}
            brandAccent={state.brandAccent}
            titleId={titleId}
            title={state.title}
            subtitle={state.description}
            identity={{ kind: "class", imageSrc: state.imageSrc }}
            metadata={state.headerMetadata}
            actions={headerActions}
          />
        )
      ) : (
        <PageHeader titleId={titleId} title="Class" />
      )}
      {state.kind === "loading" || state.kind === "error" ? (
        <QueryState
          {...pageQueryProps(
            state.kind === "loading",
            state.kind === "error" && state.message,
            "Loading class…",
            "record",
            onRetry,
          )}
        />
      ) : state.kind === "restricted" ? (
        <QueryState state={{ kind: "restricted", message: state.message }} />
      ) : (
        <Stack gap="relaxed" className="mt-[var(--space-section)]">
          {state.related}
          <RailLayout
            railId={outlineId}
            railLabel="Classroom tools"
            railHidden={!toolsVisible}
            rail={
              hasTools && (
                <Stack>
                  {live && state.lessonTools}
                  {state.progress && (
                    <Panel title="Your progress">
                      <DashboardProgress {...state.progress} />
                    </Panel>
                  )}
                  {activityOutline && (
                    <LearningActivityList
                      label="Class activities"
                      items={state.activities}
                      selectedId={state.selectedActivityId}
                      onOpen={onSelectActivity ? openActivity : undefined}
                    />
                  )}
                  {!live && state.lessonTools}
                </Stack>
              )
            }
          >
            <Stack gap="relaxed">
              {sessionContent}
              {state.tabs.length > 0 && (
                <ContentTabs
                  label={state.tabsLabel ?? "Class content"}
                  tabs={state.tabs}
                  selected={state.selectedTab}
                  onChange={onTabChange}
                />
              )}
            </Stack>
          </RailLayout>
        </Stack>
      )}
    </PageFrame>
  );
}
