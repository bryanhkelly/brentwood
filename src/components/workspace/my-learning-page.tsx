import { Link } from "../ui/link";
import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DashboardProgress } from "./dashboard-widgets";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { StatusBadge, type StatusTone } from "./workspace-panel";

export type MyLearningClass = {
  id: string;
  title: string;
  description?: string;
  dates: string;
  delivery: string;
  status: { label: string; tone: StatusTone };
  progress?: { value: number; max: number; description?: string };
  openAllowed: boolean;
  href?: string;
  relatedActions?: ReactNode;
};

export type MyLearningPageProps = {
  classes: readonly MyLearningClass[];
  loading?: boolean;
  error?: string;
  partial?: boolean;
  actions?: ReactNode;
  relatedNavigation?: ReactNode;
  onRetry?: () => void;
  onOpen: (id: string) => void;
};

/** One learner placement list for credit and noncredit. Progress is optional and owner-reported. */
export function MyLearningPage({
  classes,
  loading,
  error,
  partial,
  actions,
  relatedNavigation,
  onRetry,
  onOpen,
}: MyLearningPageProps) {
  const titleId = useId();
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        eyebrow="Learning"
        title="My learning"
        subtitle="Find your classes and continue learning."
        actions={actions}
      />
      <Stack gap="relaxed" className="mt-6">
        {relatedNavigation}
        <QueryState
          loading={loading && "Loading your classes…"}
          error={error}
          onRetry={onRetry}
          isEmpty={classes.length === 0}
          empty={<EmptyState title="No classes yet" description="Confirmed enrollments will appear here." />}
        >
          {partial && (
            <Notice tone="attention">Additional classes are available. Refine your workspace or load more.</Notice>
          )}
          <Grid columns={3}>
            {classes.map((item) => (
              <Surface key={item.id} tone="panel" padding="relaxed">
                <Stack>
                  <Inline justify="between" align="start">
                    <ProductIcon name="class" size="prominent" />
                    <StatusBadge tone={item.status.tone}>{item.status.label}</StatusBadge>
                  </Inline>
                  <Typography as="h2" variant="subheading">
                    {item.openAllowed && item.href ? (
                      <Link variant="entity" href={item.href}>
                        {item.title}
                      </Link>
                    ) : (
                      item.title
                    )}
                  </Typography>
                  {item.description && <Typography as="p">{item.description}</Typography>}
                  <Typography as="p" variant="caption" tone="muted">
                    {item.delivery} · {item.dates}
                  </Typography>
                  {item.progress && <DashboardProgress label={item.title + " progress"} {...item.progress} />}
                  {item.openAllowed && (
                    <Button onClick={() => onOpen(item.id)}>
                      Open class<span className="sr-only"> {item.title}</span>
                    </Button>
                  )}
                  {item.relatedActions && <Inline>{item.relatedActions}</Inline>}
                </Stack>
              </Surface>
            ))}
          </Grid>
        </QueryState>
      </Stack>
    </PageFrame>
  );
}
