import {
  ConnectedWorkflowsPage,
  EnrichmentProgramsPage,
  FieldTripsPage,
  ManagedGoLinksPage,
  SchoolYearSetupPage,
} from "@becomuna/brentwood";
import { fieldTripConsentLabel } from "./field-trip-state";
import { routes } from "./routes";
import { SchoolYearSetup } from "./school-year-setup";
import { defaultSchoolYear, schoolDateLabel } from "./school-year-state";
import { pilotCompletionConfirmed, type PilotState } from "./state";

type Kind = "fieldTrips" | "schoolYears" | "goLinks" | "enrichment" | "workflows";
type Props = {
  kind: Kind;
  setup?: boolean;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
};

export function SiteOperations({ kind, setup, state, update, go }: Props) {
  const site = "Community Learning Center · synthetic scenario";
  const published = state.website.published !== null;
  switch (kind) {
    case "fieldTrips":
      return (
        <FieldTripsPage
          site={site}
          destination="Community science museum"
          approved={state.tripApproved}
          consent={fieldTripConsentLabel(state)}
          onApprove={() => update({ ...state, tripApproved: true })}
        />
      );
    case "schoolYears": {
      if (setup) return <SchoolYearSetup state={state} update={update} go={go} />;
      const plan = state.schoolYearPlan ?? defaultSchoolYear;
      return (
        <SchoolYearSetupPage
          site={site}
          year={plan.year}
          firstDay={schoolDateLabel(plan.firstDay)}
          lastDay={schoolDateLabel(plan.lastDay)}
          confirmed={state.schoolYearConfirmed}
          onConfirm={() => go(routes.schoolYears.path + "/setup")}
          onEdit={() => go(routes.schoolYears.path + "/setup")}
        />
      );
    }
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
          completionConfirmed={pilotCompletionConfirmed(state)}
          onLaunch={() => go(routes.launch.path)}
          onSupport={() => go(routes.studentServices.path)}
          onCompletion={() => go(routes.completion.path)}
        />
      );
  }
}
