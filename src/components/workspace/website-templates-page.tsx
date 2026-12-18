import { Grid } from "../ui/layout";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { Panel } from "./workspace-panel";

export type WebsiteTemplate = { id: string; name: string; code: string; versionId: string };

export type WebsiteTemplatesPageProps = {
  frameId?: string;
  templates: QueryViewState;
  items: readonly WebsiteTemplate[];
  onRetry?: () => void;
};

/** The versioned website templates available to Launch Studio. Selection happens on a site's website page. */
export function WebsiteTemplatesPage({ frameId, templates, items, onRetry }: WebsiteTemplatesPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Website templates"
        subtitle="Available versioned website templates. Selection and publication require an authorized site and revision."
      />
      <QueryState
        state={templates.kind === "ready" ? { ...templates, isEmpty: items.length === 0 } : templates}
        empty={<EmptyState title="No available templates" kind="records" />}
        onRetry={onRetry}
      >
        <Grid columns={2} align="start">
          {items.map((template) => (
            <Panel key={template.id} title={template.name} description={template.code}>
              <Typography as="p">
                Template version: <code>{template.versionId}</code>
              </Typography>
            </Panel>
          ))}
        </Grid>
      </QueryState>
    </PageFrame>
  );
}
