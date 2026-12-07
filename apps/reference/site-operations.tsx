import {
  ConnectedWorkflowsPage,
  EnrichmentProgramsPage,
  FieldTripsPage,
  ManagedGoLinksPage,
  SchoolYearSetupPage,
} from "@becomuna/brentwood";
import { routes } from "./routes";
import type { PilotState } from "./state";

type Kind = "fieldTrips" | "schoolYears" | "goLinks" | "enrichment" | "workflows";
type Props = { kind: Kind; state: PilotState; update: (next: PilotState) => void; go: (path: string) => void };

export function SiteOperations({ kind, state, update, go }: Props) {
  const site = "Community Learning Center · synthetic scenario";
  const published = state.website.published !== null;
  switch (kind) {
    case "fieldTrips":
      return (
        <FieldTripsPage
          site={site}
          destination="Community science museum"
          approved={state.tripApproved}
          consent="Not collected"
          onApprove={() => update({ ...state, tripApproved: true })}
        />
      );
    case "schoolYears":
      return (
        <SchoolYearSetupPage
          site={site}
          year="2027–2028"
          firstDay="August 23, 2027"
          lastDay="June 2, 2028"
          confirmed={state.schoolYearConfirmed}
          onConfirm={() => update({ ...state, schoolYearConfirmed: true })}
        />
      );
    case "goLinks":
      return (
        <ManagedGoLinksPage
          site={site}
          alias="community-center"
          published={published}
          active={state.goLinkActive}
          onToggle={() => update({ ...state, goLinkActive: published && !state.goLinkActive })}
          onOpen={() => go(routes.websitePreview.path)}
        />
      );
    case "enrichment":
      return (
        <EnrichmentProgramsPage
          site={site}
          season="Summer 2027"
          offering="Digital skills enrichment"
          reviewed={state.enrichmentReviewed}
          onReview={() => update({ ...state, enrichmentReviewed: true })}
        />
      );
    default:
      return (
        <ConnectedWorkflowsPage
          site={site}
          published={published}
          enrollmentOpen={state.launch.enrollment}
          careStatus={state.careStatus}
          completionConfirmed={state.completionAwarded}
          onLaunch={() => go(routes.launch.path)}
          onSupport={() => go(routes.studentServices.path)}
          onCompletion={() => go(routes.completion.path)}
        />
      );
  }
}
