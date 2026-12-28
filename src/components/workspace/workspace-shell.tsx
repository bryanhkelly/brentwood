import * as React from "react";

import { PageFrame, PageHeader, type PageFrameOptions, type PageWidth } from "./page-frame";
import { useScopedBrentwood } from "../ui/core-context";
import { shellStrings } from "../ui/pattern-strings";
import { RailLayout } from "./rail-layout";
import { Stack } from "../ui/layout";

const scopedStrings = { shell: shellStrings };

export interface WorkspaceShellProps extends PageFrameOptions {
  embedded?: boolean;
  headerPresentation?: React.ComponentProps<typeof PageHeader>["presentation"];
  title: React.ReactNode;
  titleId?: string;
  /** Short label above the title, retained for existing workspace pages. */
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
  frameId,
}: WorkspaceShellProps) {
  const { strings } = useScopedBrentwood(scopedStrings);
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
    <PageFrame id={frameId} width={width} className={className} aria-labelledby={titleId}>
      {content}
    </PageFrame>
  );
}

export { WorkspaceShell };
