import { useId, type ReactNode } from "react";
import { Breadcrumbs } from "../ui/breadcrumbs";
import { Stack } from "../ui/layout";
import { PageFrame, PageHeader, type PageFrameWidthOptions } from "./page-frame";

export type ContextualReportPageProps = PageFrameWidthOptions & {
  /** The report's title, also the current breadcrumb. */
  title: string;
  /** What the report covers and its boundary. */
  description?: ReactNode;
  /** The page the report opens from. Renders a breadcrumb trail from it to this report. */
  parent?: { label: string; href: string };
  /** A caller-built trail. Takes precedence over `parent`. */
  breadcrumbs?: ReactNode;
  /** Page-level commands, beside the title. */
  actions?: ReactNode;
  /** Navigation between reporting destinations, shown below the header. */
  navigation?: ReactNode;
  /** The contextual report section and any caller-owned definition panels. */
  children: ReactNode;
};

/**
 * Page frame for a contextual report section that renders no frame or heading of its own, such as
 * `InstructorReviewPage`, `FacilitatorPeriodSummaryPage`, `PersonalPeriodSummaryPage` and
 * `ExecutiveScorecardPage`. Presentation only: the host routes, chooses the report and fetches its data.
 * Width defaults to the dashboard frame, the frame analytical pages use.
 */
export function ContextualReportPage({
  title,
  description,
  parent,
  breadcrumbs,
  actions,
  navigation,
  children,
  frameId,
  width = "dashboard",
}: ContextualReportPageProps) {
  const titleId = useId();
  const trail =
    breadcrumbs ??
    (parent && (
      <Breadcrumbs
        items={[
          { id: "parent", label: parent.label, href: parent.href },
          { id: "report", label: title, current: true },
        ]}
      />
    ));
  return (
    <PageFrame id={frameId} width={width} aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title={title} subtitle={description} actions={actions} breadcrumbs={trail} />
      <Stack gap="relaxed">
        {navigation}
        {children}
      </Stack>
    </PageFrame>
  );
}
