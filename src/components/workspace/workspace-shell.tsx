import * as React from "react";

import { PageFrame, PageHeader, type PageWidth } from "./page-frame";
import { useBrentwood } from "../ui/provider";
import { RailLayout } from "./rail-layout";
import { Stack } from "../ui/layout";

export interface WorkspaceShellProps {
  embedded?: boolean;
  headerPresentation?: React.ComponentProps<typeof PageHeader>["presentation"];
  title: React.ReactNode;
  titleId?: string;
  /** @deprecated Redundant header eyebrows are not rendered. */
  eyebrow?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumbs?: React.ReactNode;
  width?: PageWidth;
  rail?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

function WorkspaceShell({
  embedded = false,
  headerPresentation,
  title,
  titleId,
  subtitle,
  actions,
  breadcrumbs,
  width = "standard",
  rail,
  className,
  children,
}: WorkspaceShellProps) {
  const { strings } = useBrentwood();
  const content = (
    <>
      <PageHeader
        presentation={headerPresentation}
        title={title}
        titleId={titleId}
        subtitle={subtitle}
        actions={actions}
        breadcrumbs={breadcrumbs}
      />
      {rail ? (
        <RailLayout gap="relaxed" rail={<Stack>{rail}</Stack>} railLabel={strings.shell.relatedContext} stickyRail>
          {children}
        </RailLayout>
      ) : (
        children
      )}
    </>
  );
  return embedded ? (
    <section className={className}>{content}</section>
  ) : (
    <PageFrame width={width} className={className} aria-labelledby={titleId}>
      {content}
    </PageFrame>
  );
}

export { WorkspaceShell };
