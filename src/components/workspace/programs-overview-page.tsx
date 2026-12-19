import { Grid } from "../ui/layout";
import { Link } from "../ui/link";
import { DashboardShortcut } from "./dashboard-layout";
import { PageFrame, PageHeader } from "./page-frame";

export type ProgramDestination = { title: string; href: string; description: string };

export type ProgramsOverviewPageProps = {
  frameId?: string;
  /** Program administration destinations, in the order the work usually happens. */
  destinations: readonly ProgramDestination[];
  /** Present when the person came from Launch Studio; the header links back to it. */
  returnToLaunchHref?: string | undefined;
};

/** The program administration hub: one entry for each place program setup happens. */
export function ProgramsOverviewPage({ frameId, destinations, returnToLaunchHref }: ProgramsOverviewPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Programs"
        subtitle="Set up programs, curriculum, classes and enrollment."
        breadcrumbs={returnToLaunchHref ? <Link href={returnToLaunchHref}>Return to Launch Studio</Link> : undefined}
      />
      <Grid columns={3}>
        {destinations.map((destination) => (
          <DashboardShortcut key={destination.title} title={destination.title} description={destination.description}>
            <a href={destination.href}>{destination.title}</a>
          </DashboardShortcut>
        ))}
      </Grid>
    </PageFrame>
  );
}
