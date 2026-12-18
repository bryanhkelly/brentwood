import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { CommandFieldForm, type CommandFormState } from "./command-field-form";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { Panel } from "./workspace-panel";

/** A service request for an authorized deployment and beneficiary. The summary must not hold case details. */
export type ProfessionalServiceRequestDraft = {
  deploymentId: string;
  learnerId: string;
  summary: string;
  confirmed: boolean;
};

/**
 * Request a professional service for an authorized operation and deployment. A request establishes no
 * provider qualification, engagement or payment.
 */
export type ProfessionalServiceRequestPageProps = PageFrameOptions &
  (
    | {
        presentation: "request";
        /** The viewer cannot request services for this organization. */
        unavailable: true;
      }
    | {
        presentation: "request";
        unavailable?: false;
        overviewHref: string;
        /** False until the viewer selects an authorized operation. */
        operationSelected: boolean;
        /** The operation's deployments on the current page. */
        deployments: QueryViewState;
        onRetryDeployments?: () => void;
        canGoToFirstPage: boolean;
        canGoToNextPage: boolean;
        onFirstPage: () => void;
        onNextPage: () => void;
        request: CommandFormState<ProfessionalServiceRequestDraft> & {
          deploymentOptions: readonly { value: string; label: string }[];
        };
      }
  );

/** The request presentation of `ProfessionalServicesPage`. Not a public export. */
export function ProfessionalServiceRequest(props: ProfessionalServiceRequestPageProps) {
  if (props.unavailable) {
    return (
      <PageFrame id={props.frameId}>
        <EmptyState title="Services workspace unavailable" kind="records" />
      </PageFrame>
    );
  }
  const {
    frameId,
    overviewHref,
    operationSelected,
    deployments,
    onRetryDeployments,
    canGoToFirstPage,
    canGoToNextPage,
    onFirstPage,
    onNextPage,
    request,
  } = props;
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Professional services"
        subtitle="Request a service for an authorized operation and deployment."
      />
      <Stack gap="relaxed">
        <Link href={overviewHref}>Organization overview</Link>
        <Notice tone="attention">
          A service request does not establish a provider qualification, engagement or payment. Provider matching and
          completion are not available until qualification and compensation safeguards are verified.
        </Notice>
        <Panel title="Request professional service">
          {operationSelected ? (
            <Stack>
              <QueryState state={deployments} onRetry={onRetryDeployments}>
                {request.deploymentOptions.length ? (
                  <CommandFieldForm
                    label="Request professional service"
                    state={request}
                    submitLabel="Submit service request"
                    fields={[
                      {
                        key: "deploymentId",
                        label: "Deployment",
                        kind: "select",
                        options: request.deploymentOptions,
                        required: true,
                      },
                      { key: "learnerId", label: "Authorized beneficiary reference", required: true },
                      {
                        key: "summary",
                        label: "Service requested (no sensitive case details)",
                        kind: "textarea",
                        required: true,
                      },
                      { key: "confirmed", label: "Confirm authority to request this service", kind: "checkbox" },
                    ]}
                  />
                ) : (
                  <EmptyState title="No deployments on this page for the selected operation" kind="records" />
                )}
              </QueryState>
              <Inline>
                <Button type="button" variant="outline" disabled={!canGoToFirstPage} onClick={onFirstPage}>
                  First page
                </Button>
                <Button type="button" variant="outline" disabled={!canGoToNextPage} onClick={onNextPage}>
                  Next page
                </Button>
              </Inline>
            </Stack>
          ) : (
            <EmptyState title="Select an authorized operation" kind="records" />
          )}
        </Panel>
      </Stack>
    </PageFrame>
  );
}
