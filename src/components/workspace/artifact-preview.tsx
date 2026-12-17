import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { useBrentwood } from "../ui/full-context";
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
  const { strings } = useBrentwood();
  return (
    <section aria-label={title} className="min-w-0">
      <Stack>
        <Inline justify="between">
          <Typography as="h2" variant="subheading">
            {title}
          </Typography>
          {onRefresh && (
            <Button size="sm" variant="outline" disabled={state.kind === "loading"} onClick={onRefresh}>
              {strings.artifacts.refresh}
            </Button>
          )}
        </Inline>
        {state.kind === "ready" ? (
          <>
            <Surface tone="subtle" padding="standard">
              {children ?? <QueryState state={{ kind: "unavailable", message: strings.artifacts.unavailable }} />}
            </Surface>
            {state.revisionLabel && (
              <Typography as="p" variant="caption">
                {strings.artifacts.revision(state.revisionLabel)}
              </Typography>
            )}
            {downloadAllowed && onDownload && (
              <Button variant="outline" className="self-start" onClick={onDownload}>
                {strings.artifacts.download}
              </Button>
            )}
          </>
        ) : state.kind === "loading" || state.kind === "failed" ? (
          <QueryState
            {...pageQueryProps(
              state.kind === "loading",
              state.kind === "failed" && state.detail,
              strings.artifacts.preparing,
              "record",
              onRefresh,
            )}
          />
        ) : state.kind === "blocked" ? (
          <QueryState state={{ kind: "restricted", message: state.detail }} />
        ) : (
          <QueryState state={{ kind: "unavailable", message: state.detail }} />
        )}
        <Typography as="p" variant="caption" tone="muted">
          {strings.artifacts.boundary}
        </Typography>
      </Stack>
    </section>
  );
}
