import { useId, useRef, useLayoutEffect, type ComponentProps, type ReactNode } from "react";
import { Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { PageFrame, PageHeader } from "./page-frame";
import { RecordHeader, type RecordFact } from "./record-layout";
import { ContentTabs, type ContentTab } from "./content-tabs";
import { DashboardProgress } from "./dashboard-widgets";
import { LearningActivityList, type LearningActivityItem } from "./education-records";
import { InstructionalMedia } from "./instructional-media";
import { EmbeddedExperience, ExternalSessionCard } from "./external-integration";
import { Notice } from "./notice";
import { Avatar } from "./workspace-panel";
import { Button } from "../ui/button";
import { QueryState } from "./query-state";

type MediaProps = Omit<ComponentProps<typeof InstructionalMedia>, "presentation" | "controls">;

export type LearnerClassDelivery =
  | { kind: "recorded"; media: MediaProps }
  | { kind: "synchronized"; media: MediaProps; detail: string; actions?: ReactNode }
  | {
      kind: "live";
      session: ComponentProps<typeof ExternalSessionCard>;
      embedded?: ComponentProps<typeof EmbeddedExperience>;
    }
  | { kind: "independent" | "in-person" | "completed"; title: string; detail: string; actions?: ReactNode };

export type LearnerClassPageProps = {
  state:
    | { kind: "loading" }
    | { kind: "error"; message: string }
    | { kind: "restricted"; message: string }
    | {
        kind: "ready";
        title: string;
        description: string;
        imageSrc?: string;
        headerMetadata?: readonly RecordFact[];
        instructors: readonly {
          id: string;
          name: string;
          detail?: string;
          photoSrc?: string;
          profileAllowed?: boolean;
        }[];
        session: { title: string; detail?: string; description?: string };
        delivery: LearnerClassDelivery;
        activities: readonly LearningActivityItem[];
        selectedActivityId?: string;
        progress?: { label: string; value: number; max: number; description?: string };
        tabs: readonly ContentTab[];
        selectedTab: string;
        /** Class tab that contains session delivery. Omit only for legacy callers until reconciled. */
        sessionTabId?: string;
        actions?: ReactNode;
      };
  onRetry?: () => void;
  onSelectActivity?: (id: string) => void;
  onOpenInstructor?: (id: string) => void;
  onTabChange: (id: string) => void;
};

function Delivery({ delivery }: { delivery: LearnerClassDelivery }) {
  switch (delivery.kind) {
    case "recorded":
      return <InstructionalMedia {...delivery.media} presentation="learning" />;
    case "synchronized":
      return (
        <Stack>
          <Notice tone="info">{delivery.detail}</Notice>
          <InstructionalMedia {...delivery.media} presentation="learning" controls={false} />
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
  onRetry,
  onSelectActivity,
  onTabChange,
  onOpenInstructor,
}: LearnerClassPageProps) {
  const titleId = useId();
  const sessionHeading = useRef<HTMLHeadingElement>(null);
  const requestedActivity = useRef<string | undefined>(undefined);
  const selectedActivityId = state.kind === "ready" ? state.selectedActivityId : undefined;
  useLayoutEffect(() => {
    if (selectedActivityId !== undefined && requestedActivity.current === selectedActivityId) {
      requestedActivity.current = undefined;
      sessionHeading.current?.focus();
    }
  }, [selectedActivityId]);
  return (
    <PageFrame id="main-content" width="wide" aria-labelledby={titleId}>
      {state.kind === "ready" ? (
        <RecordHeader
          titleId={titleId}
          eyebrow="My learning / Class"
          title={state.title}
          subtitle={state.description}
          identity={{ kind: "class", imageSrc: state.imageSrc }}
          metadata={state.headerMetadata}
          actions={state.actions}
        />
      ) : (
        <PageHeader titleId={titleId} eyebrow="My learning" title="Class" />
      )}
      {state.kind === "loading" ? (
        <QueryState loading="Loading class…" />
      ) : state.kind === "error" ? (
        <QueryState error={state.message} onRetry={onRetry} />
      ) : state.kind === "restricted" ? (
        <Notice tone="attention">{state.message}</Notice>
      ) : (
        <Stack gap="relaxed" className="mt-6">
          {state.instructors.length > 0 && (
            <Surface tone="panel" padding="standard">
              <Stack gap="compact">
                <Typography as="h2" variant="subheading">
                  Instructors
                </Typography>
                {state.instructors.map((instructor) => (
                  <Inline key={instructor.id} justify="between">
                    <Inline wrap={false}>
                      <Avatar name={instructor.name} photoSrc={instructor.photoSrc} />
                      <Stack gap="none">
                        <Typography as="p" variant="body" className="font-semibold">
                          {instructor.name}
                        </Typography>
                        {instructor.detail && (
                          <Typography as="p" variant="caption" tone="muted">
                            {instructor.detail}
                          </Typography>
                        )}
                      </Stack>
                    </Inline>
                    {instructor.profileAllowed && onOpenInstructor && (
                      <Button variant="ghost" size="sm" onClick={() => onOpenInstructor(instructor.id)}>
                        View profile<span className="sr-only"> {instructor.name}</span>
                      </Button>
                    )}
                  </Inline>
                ))}
              </Stack>
            </Surface>
          )}
          <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,18rem)]">
            <Stack gap="relaxed">
              {(!state.sessionTabId || !state.tabs.some((tab) => tab.id === state.sessionTabId)) && (
                <>
                  <Surface tone="editorial" padding="relaxed">
                    <Stack gap="compact">
                      <h2
                        ref={sessionHeading}
                        tabIndex={-1}
                        data-type="section"
                        className="v7-type text-balance focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
                      >
                        {state.session.title}
                      </h2>
                      {state.session.detail && (
                        <Typography as="p" variant="caption" tone="muted">
                          {state.session.detail}
                        </Typography>
                      )}
                      {state.session.description && (
                        <Typography as="p" variant="reading">
                          {state.session.description}
                        </Typography>
                      )}
                    </Stack>
                  </Surface>
                  <Delivery delivery={state.delivery} />
                </>
              )}
              {state.tabs.length > 0 && (
                <ContentTabs
                  label="Class content"
                  tabs={state.tabs.map((tab) =>
                    tab.id === state.sessionTabId
                      ? {
                          ...tab,
                          content: (
                            <Stack gap="relaxed">
                              <Surface tone="editorial" padding="relaxed">
                                <Stack gap="compact">
                                  <h2
                                    ref={sessionHeading}
                                    tabIndex={-1}
                                    data-type="section"
                                    className="v7-type text-balance focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
                                  >
                                    {state.session.title}
                                  </h2>
                                  {state.session.detail && (
                                    <Typography as="p" variant="caption" tone="muted">
                                      {state.session.detail}
                                    </Typography>
                                  )}
                                  {state.session.description && (
                                    <Typography as="p" variant="reading">
                                      {state.session.description}
                                    </Typography>
                                  )}
                                </Stack>
                              </Surface>
                              <Delivery delivery={state.delivery} />
                              {tab.content}
                            </Stack>
                          ),
                        }
                      : tab,
                  )}
                  selected={state.selectedTab}
                  onChange={onTabChange}
                />
              )}
            </Stack>
            <Stack gap="relaxed">
              {state.progress && <DashboardProgress {...state.progress} />}
              <LearningActivityList
                label="Class activities"
                items={state.activities}
                selectedId={state.selectedActivityId}
                onOpen={
                  onSelectActivity
                    ? (id) => {
                        if (id !== selectedActivityId) requestedActivity.current = id;
                        onSelectActivity(id);
                      }
                    : undefined
                }
              />
            </Stack>
          </div>
        </Stack>
      )}
    </PageFrame>
  );
}
