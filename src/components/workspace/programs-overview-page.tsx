import { useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid } from "../ui/layout";
import { Link } from "../ui/link";
import { DashboardShortcut } from "./dashboard-layout";
import { DirectoryTable } from "./directory-table";
import { DiscoveryCollection, DiscoveryPage, type CollectionView } from "./discovery-page";
import { EmptyState } from "./empty-state";
import { ProgramCard, type ProgramCardProps } from "./learning-catalog-cards";
import { PageSection } from "./page-section";
import type { QueryViewState } from "./query-state";
import { StatusBadge } from "./workspace-panel";

export type ProgramDestination = { title: string; href: string; description: string };

/** One of the organization's programs; every field is resolved by the caller. */
export type ProgramsOverviewItem = Omit<ProgramCardProps, "headingLevel" | "actions" | "commands"> & { id: string };

export type ProgramsOverviewPageProps = {
  frameId?: string;
  /** Program administration destinations, in the order the work usually happens. */
  destinations: readonly ProgramDestination[];
  /** Present when the person came from Launch Studio; the header links back to it. */
  returnToLaunchHref?: string | undefined;
  /** The organization's programs as cards or a list. Omit to show only the destinations. */
  programs?: readonly ProgramsOverviewItem[];
  /** The read behind `programs`, as the caller observes it. */
  programsState?: QueryViewState;
  onRetry?: () => void;
  /** Adds "Create program" to the header. */
  createProgramHref?: string;
  /** Cards or the table. Supply both to remember the choice; otherwise the page starts with cards. */
  view?: CollectionView;
  onViewChange?: (view: CollectionView) => void;
  /** Curriculum the organization may add, normally a DiscoveryCollection of CurriculumCards. */
  marketplace?: ReactNode;
};

/** Programs: the organization's programs, curriculum it may add, and where program setup happens. */
export function ProgramsOverviewPage({
  frameId,
  destinations,
  returnToLaunchHref,
  programs,
  programsState,
  onRetry,
  createProgramHref,
  view: viewProp,
  onViewChange,
  marketplace,
}: ProgramsOverviewPageProps) {
  const [ownView, setOwnView] = useState<CollectionView>("cards");
  const view = viewProp ?? ownView;
  const changeView = (next: CollectionView) => {
    setOwnView(next);
    onViewChange?.(next);
  };
  const createProgram = createProgramHref && (
    <Button asChild>
      <Link href={createProgramHref}>Create program</Link>
    </Button>
  );
  const ready = !programsState || programsState.kind === "ready";
  return (
    <DiscoveryPage
      frameId={frameId}
      title="Programs"
      subtitle={
        programs
          ? "Your organization's programs, curriculum you can add, and where program work happens."
          : "Set up programs, curriculum, classes and enrollment."
      }
      breadcrumbs={returnToLaunchHref ? <Link href={returnToLaunchHref}>Return to Launch Studio</Link> : undefined}
      actions={createProgram}
    >
      {programs && (
        <DiscoveryCollection
          title="Your programs"
          loading={programsState?.kind === "loading" ? (programsState.message ?? true) : undefined}
          error={
            programsState && programsState.kind !== "ready" && programsState.kind !== "loading"
              ? programsState.message
              : undefined
          }
          onRetry={onRetry}
          empty={
            <EmptyState
              kind="first-use"
              presentation="region"
              title="No programs yet"
              description="Create a program, or start from curriculum in the marketplace."
              actions={
                createProgramHref && (
                  <Button asChild variant="secondary">
                    <Link href={createProgramHref}>Create program</Link>
                  </Button>
                )
              }
            />
          }
          view={
            ready
              ? {
                  value: view,
                  onValueChange: changeView,
                  list: (
                    <DirectoryTable
                      label="Your programs"
                      caption={programs.length === 1 ? "1 program" : programs.length + " programs"}
                      rows={programs}
                      rowKey={(row) => row.id}
                      rowLabel={(row) => row.title}
                      columns={[
                        {
                          id: "title",
                          title: "Program",
                          render: (row) =>
                            row.href ? (
                              <Link variant="entity" href={row.href}>
                                {row.title}
                              </Link>
                            ) : (
                              row.title
                            ),
                        },
                        {
                          id: "status",
                          title: "Status",
                          render: (row) =>
                            row.status && (
                              <StatusBadge tone={row.status.tone ?? "info"}>{row.status.label}</StatusBadge>
                            ),
                        },
                        { id: "kind", title: "Kind", render: (row) => row.kind ?? "—" },
                        {
                          id: "offerings",
                          title: "Offerings",
                          align: "end",
                          render: (row) => (row.offeringCount === undefined ? "—" : String(row.offeringCount)),
                        },
                        {
                          id: "classes",
                          title: "Classes",
                          align: "end",
                          render: (row) => (row.classCount === undefined ? "—" : String(row.classCount)),
                        },
                        { id: "delivery", title: "Delivery", render: (row) => row.delivery ?? "—" },
                        { id: "location", title: "Location", render: (row) => row.location ?? "—" },
                      ]}
                    />
                  ),
                }
              : undefined
          }
        >
          {programs.map(({ id, ...program }) => (
            <ProgramCard key={id} {...program} />
          ))}
        </DiscoveryCollection>
      )}
      {marketplace}
      <PageSection title="Program administration">
        <Grid columns={3}>
          {destinations.map((destination) => (
            <DashboardShortcut key={destination.title} title={destination.title} description={destination.description}>
              <a href={destination.href}>{destination.title}</a>
            </DashboardShortcut>
          ))}
        </Grid>
      </PageSection>
    </DiscoveryPage>
  );
}
