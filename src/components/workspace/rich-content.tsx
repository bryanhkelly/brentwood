import { Suspense, useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Link } from "../ui/link";
import { useBrentwood } from "../ui/provider";
import { QueryState } from "./query-state";
import { DeferredFeatureBoundary, useRetryableLazy } from "./deferred-feature-boundary";
import { kinds, safeLink, type ContentBlock, type RichContentEditorProps } from "./rich-content-model";

export type { ContentBlockKind, ContentInlineMark, ContentResourceOption, ContentBlock } from "./rich-content-model";

function TextContent({ block }: { block: ContentBlock }) {
  const marks = [...(block.marks ?? [])]
    .filter(
      (mark) =>
        Number.isSafeInteger(mark.start) &&
        Number.isSafeInteger(mark.end) &&
        mark.start >= 0 &&
        mark.end > mark.start &&
        mark.end <= block.text.length &&
        block.text.slice(mark.start, mark.end) === mark.quote,
    )
    .sort((a, b) => a.start - b.start);
  const segments: ReactNode[] = [];
  let offset = 0;
  for (const mark of marks) {
    if (mark.start < offset) continue;
    segments.push(block.text.slice(offset, mark.start));
    segments.push(
      mark.kind === "strong" ? <strong key={mark.start}>{mark.quote}</strong> : <em key={mark.start}>{mark.quote}</em>,
    );
    offset = mark.end;
  }
  segments.push(block.text.slice(offset));
  return block.emphasis === "strong" ? (
    <strong>{segments}</strong>
  ) : block.emphasis === "italic" ? (
    <em>{segments}</em>
  ) : (
    <>{segments}</>
  );
}
/** Structured, escaped text only; never interprets supplied HTML or script. */
export function RichContentViewer({
  blocks,
  label: labelProp,
  renderResource,
}: {
  blocks: readonly ContentBlock[];
  label?: string;
  renderResource?: (id: string) => ReactNode;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.content.label;
  return (
    <section aria-label={label} className="min-w-0 space-y-3 [overflow-wrap:anywhere]">
      {blocks.map((block) => {
        const text = <TextContent block={block} />;
        switch (block.kind) {
          case "resource":
            return (
              <div key={block.id} className="border border-border p-3">
                {block.text && <p>{block.text}</p>}
                {(block.resourceId && renderResource?.(block.resourceId)) || (
                  <p className="text-sm text-muted-foreground">{strings.content.resourceUnavailable}</p>
                )}
              </div>
            );
          case "heading":
            return (
              <Typography key={block.id} as="h3" variant="subheading">
                {text}
              </Typography>
            );
          case "quote":
            return (
              <blockquote key={block.id} className="border-s-2 border-border ps-3 whitespace-pre-wrap">
                {text}
              </blockquote>
            );
          case "code":
            return (
              <pre
                key={block.id}
                className="overflow-x-auto whitespace-pre-wrap border border-border bg-muted p-3 text-sm"
              >
                <code>{block.text}</code>
              </pre>
            );
          case "link": {
            const href = safeLink(block.href);
            return (
              <p key={block.id}>
                {href ? (
                  <Link href={href}>{text}</Link>
                ) : (
                  <>
                    {text} <span className="text-muted-foreground">{strings.content.linkUnavailable}</span>
                  </>
                )}
              </p>
            );
          }
          case "bulletList":
          case "numberedList": {
            const List = block.kind === "bulletList" ? "ul" : "ol";
            return (
              <List
                key={block.id}
                className={block.kind === "bulletList" ? "list-disc space-y-1 ps-5" : "list-decimal space-y-1 ps-5"}
              >
                {block.text
                  .split("\n")
                  .filter((line) => line.trim())
                  .map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
              </List>
            );
          }
          case "disclosure":
            return (
              <details key={block.id} className="border border-border p-3">
                <summary className="min-h-11 cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-ring">
                  {block.title || strings.common.details}
                </summary>
                <p className="whitespace-pre-wrap">{text}</p>
              </details>
            );
          default:
            return (
              <p key={block.id} className="whitespace-pre-wrap">
                {text}
              </p>
            );
        }
      })}
    </section>
  );
}
/** The edit controls are loaded only when an editing surface is mounted.
 * Reading and server-rendered previews remain synchronous. */
const loadEditorFields = () => import("./rich-content-editor-fields");
// Controls are passed in rather than imported by the lazy module: shared imports would be split
// into extra chunks that compress worse (measured: +1.7 kB gzip for the whole library).
const editorControls = { Button, Field, Input, Select, Textarea, Inline, Stack, Surface, Typography, kinds, safeLink };

export function RichContentEditor(props: RichContentEditorProps) {
  const { strings } = useBrentwood();
  const id = useId();
  const [EditorFields, reloadEditor] = useRetryableLazy(loadEditorFields);
  if (props.readOnly) {
    return (
      <section aria-labelledby={id} className="min-w-0">
        <Stack>
          <Typography id={id} as="h2" variant="subheading">
            {props.label ?? strings.content.editor}
          </Typography>
          <RichContentViewer blocks={props.blocks} renderResource={props.renderResource} />
        </Stack>
      </section>
    );
  }
  const preview = <RichContentViewer blocks={props.blocks} renderResource={props.renderResource} />;
  return (
    <DeferredFeatureBoundary
      onRetry={reloadEditor}
      fallback={(retry) => (
        <Stack>
          <QueryState error={strings.common.loadFailed} onRetry={retry} />
          {preview}
        </Stack>
      )}
    >
      <Suspense
        fallback={
          <Stack>
            <QueryState loading={strings.loading} />
            {preview}
          </Stack>
        }
      >
        <EditorFields {...props} controls={editorControls} strings={strings} />
      </Suspense>
    </DeferredFeatureBoundary>
  );
}
export type DocumentRevision = {
  id: string;
  label: string;
  status: "draft" | "published" | "superseded";
  dateLabel?: string;
  authorLabel?: string;
  blocks: readonly ContentBlock[];
};
/** Side-by-side semantic revision comparison; not a computed diff or publication decision. */
export function DocumentRevisionComparison({ before, after }: { before: DocumentRevision; after: DocumentRevision }) {
  const { strings } = useBrentwood();
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
      {(
        [
          [strings.content.earlierRevision, before],
          [strings.content.laterRevision, after],
        ] as const
      ).map(([title, revision]) => (
        <Surface key={title} tone="panel" padding="standard">
          <Stack>
            <Typography as="h3" variant="subheading">
              {title}: {revision.label}
            </Typography>
            <Typography as="p" variant="caption" tone="muted">
              {[revision.status, revision.dateLabel, revision.authorLabel].filter(Boolean).join(" · ")}
            </Typography>
            <RichContentViewer blocks={revision.blocks} label={strings.content.contentOf(title)} />
          </Stack>
        </Surface>
      ))}
    </div>
  );
}

/** @deprecated Use RichContentViewer. Same canonical implementation; retained for V1 migration. */
export const RichContent = RichContentViewer;
