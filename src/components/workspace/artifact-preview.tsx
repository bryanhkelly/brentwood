import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { QueryState } from "./query-state";
import { WorkspaceNotice } from "./notice";
export type ArtifactPreviewState =
  | { kind: "loading" }
  | { kind: "ready"; revisionLabel?: string }
  | { kind: "blocked" | "failed" | "unavailable"; detail: string };
/** Controlled generated-artifact presentation. The owner supplies the authorized
 * renderer, exact input revision and output. No arbitrary HTML, iframe or generation. */
export function ArtifactPreview({
  title,
  state,
  children,
  onRefresh,
  onDownload,
  downloadAllowed = false,
}: {
  title: string;
  state: ArtifactPreviewState;
  children?: ReactNode;
  onRefresh?: () => void;
  onDownload?: () => void;
  downloadAllowed?: boolean;
}) {
  return (
    <section aria-label={title} className="min-w-0">
      <Stack>
        <Inline justify="between">
          <Typography as="h2" variant="subheading">
            {title}
          </Typography>
          {onRefresh && (
            <Button size="sm" variant="outline" disabled={state.kind === "loading"} onClick={onRefresh}>
              Refresh preview
            </Button>
          )}
        </Inline>
        {state.kind === "ready" ? (
          <>
            <Surface tone="subtle" padding="standard">
              {children ?? <WorkspaceNotice tone="attention">Preview content unavailable.</WorkspaceNotice>}
            </Surface>
            {state.revisionLabel && (
              <Typography as="p" variant="caption">
                Preview revision: {state.revisionLabel}
              </Typography>
            )}
            {downloadAllowed && onDownload && (
              <Button variant="outline" className="self-start" onClick={onDownload}>
                Download artifact
              </Button>
            )}
          </>
        ) : state.kind === "loading" ? (
          <QueryState loading="Preparing preview…" />
        ) : (
          <WorkspaceNotice tone={state.kind === "failed" ? "danger" : "attention"}>{state.detail}</WorkspaceNotice>
        )}
        <Typography as="p" variant="caption" tone="muted">
          A preview does not publish or distribute an artifact.
        </Typography>
      </Stack>
    </section>
  );
}
