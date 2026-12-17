import * as React from "react";
import { Inline, Stack } from "../ui/layout";
import { useCoreBrentwood } from "../ui/core-context";
import { Typography } from "../ui/typography";

export interface EmptyStateProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Successful empty content, not a request failure or unavailable resource. */
  kind?: "records" | "matches" | "first-use" | "unconfigured";
  /** One meaningful next action, or a compact group when the workflow requires it. */
  actions?: React.ReactNode;
  /** Full pages may use more vertical space; regions stay compact and unframed. */
  presentation?: "page" | "region";
}

function EmptyState({ title, description, kind = "records", actions, presentation = "region" }: EmptyStateProps) {
  const { strings } = useCoreBrentwood();
  const page = presentation === "page";
  return (
    <Stack
      data-empty-kind={kind}
      data-empty-presentation={presentation}
      gap="compact"
      align={page ? "center" : "start"}
      className={
        page
          ? "@container min-w-0 py-[var(--space-section)] text-center [overflow-wrap:anywhere]"
          : "@container min-w-0 py-[var(--space-standard)] [overflow-wrap:anywhere]"
      }
    >
      <Typography as="div" variant="subheading">
        {title ?? strings.status.empty[kind]}
      </Typography>
      {description && (
        <Typography as="div" variant="body" tone="muted">
          {description}
        </Typography>
      )}
      {actions && <Inline justify={page ? "center" : "start"}>{actions}</Inline>}
    </Stack>
  );
}
export { EmptyState };
