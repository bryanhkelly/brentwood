import { Button, Notice, PageFrame, PageHeader, RecordFacts, Stack, Surface } from "@becomuna/brentwood";
import { routes } from "./routes";
import type { PilotState } from "./state";

type Kind = "fieldTrips" | "schoolYears" | "goLinks" | "enrichment" | "workflows";
type Props = { kind: Kind; state: PilotState; update: (next: PilotState) => void; go: (path: string) => void };

export function SiteOperations({ kind, state, update, go }: Props) {
  const titles = {
    fieldTrips: "Field trips",
    schoolYears: "School-year setup",
    goLinks: "Managed Go Links",
    enrichment: "Enrichment review",
    workflows: "Connected workflows",
  };
  const published = state.website.published !== null;
  return (
    <PageFrame>
      <PageHeader title={titles[kind]} subtitle="Community Learning Center · synthetic scenario" />
      <Surface tone="panel" padding="standard">
        <Stack gap="relaxed">
          {kind === "fieldTrips" ? (
            <>
              <RecordFacts
                label="Proposed field trip"
                items={[
                  { label: "Destination", value: "Community science museum" },
                  { label: "Approval", value: state.tripApproved ? "Approved" : "Awaiting review" },
                  { label: "Guardian consent", value: "Not collected" },
                ]}
              />
              <Button disabled={state.tripApproved} onClick={() => update({ ...state, tripApproved: true })}>
                Approve proposed trip
              </Button>
              <Notice>Trip approval does not establish individual permission to participate.</Notice>
            </>
          ) : kind === "schoolYears" ? (
            <>
              <RecordFacts
                label="Academic calendar draft"
                items={[
                  { label: "School year", value: "2027–2028" },
                  { label: "First day", value: "August 23, 2027" },
                  { label: "Last day", value: "June 2, 2028" },
                  { label: "Status", value: state.schoolYearConfirmed ? "Confirmed" : "Draft" },
                ]}
              />
              <Button
                disabled={state.schoolYearConfirmed}
                onClick={() => update({ ...state, schoolYearConfirmed: true })}
              >
                Confirm calendar draft
              </Button>
            </>
          ) : kind === "goLinks" ? (
            <>
              <RecordFacts
                label="Site website link"
                items={[
                  { label: "Alias", value: "community-center" },
                  { label: "Destination", value: published ? "Published site website" : "Not published" },
                  { label: "Status", value: published && state.goLinkActive ? "Active" : "Inactive" },
                ]}
              />
              <Button disabled={!published} onClick={() => update({ ...state, goLinkActive: !state.goLinkActive })}>
                {state.goLinkActive ? "Deactivate link" : "Activate link"}
              </Button>
              <Button
                variant="outline"
                disabled={!published || !state.goLinkActive}
                onClick={() => go(routes.websitePreview.path)}
              >
                Open local destination
              </Button>
            </>
          ) : kind === "enrichment" ? (
            <>
              <RecordFacts
                label="Extended learning evidence"
                items={[
                  { label: "Season", value: "Summer 2027" },
                  { label: "Offering", value: "Digital skills enrichment" },
                  { label: "Review", value: state.enrichmentReviewed ? "Reviewed" : "Awaiting independent review" },
                ]}
              />
              <Button
                disabled={state.enrichmentReviewed}
                onClick={() => update({ ...state, enrichmentReviewed: true })}
              >
                Record evidence review
              </Button>
              <Notice>Review alone does not activate enrollment.</Notice>
            </>
          ) : (
            <>
              <RecordFacts
                label="Connected operational evidence"
                items={[
                  { label: "Website", value: published ? "Published" : "Pending" },
                  { label: "Enrollment", value: state.launch.enrollment ? "Open" : "Closed" },
                  { label: "Support request", value: state.careStatus },
                  { label: "Completion", value: state.completionAwarded ? "Confirmed" : "Not confirmed" },
                ]}
              />
              <Button onClick={() => go(routes.launch.path)}>Review launch workflow</Button>
              <Button variant="outline" onClick={() => go(routes.studentServices.path)}>
                Review support workflow
              </Button>
              <Button variant="outline" onClick={() => go(routes.completion.path)}>
                Review completion workflow
              </Button>
            </>
          )}
        </Stack>
      </Surface>
    </PageFrame>
  );
}
