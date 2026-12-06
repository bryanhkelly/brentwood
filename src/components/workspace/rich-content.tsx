import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Link } from "../ui/link";
import { useBrentwood } from "../ui/provider";

export type ContentBlockKind =
  "paragraph" | "heading" | "quote" | "code" | "link" | "bulletList" | "numberedList" | "disclosure" | "resource";
export type ContentInlineMark = { start: number; end: number; quote: string; kind: "strong" | "italic" };
export type ContentResourceOption = { id: string; label: string; disabled?: boolean };
export type ContentBlock = {
  id: string;
  kind: ContentBlockKind;
  text: string;
  title?: string;
  href?: string;
  emphasis?: "plain" | "strong" | "italic";
  marks?: readonly ContentInlineMark[];
  resourceId?: string;
};
const kinds: readonly ContentBlockKind[] = [
  "paragraph",
  "heading",
  "quote",
  "code",
  "link",
  "bulletList",
  "numberedList",
  "disclosure",
  "resource",
];
/** Only explicit absolute HTTP(S) and mailto links; no executable or protocol-relative URLs. */
function safeLink(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    return ["https:", "http:", "mailto:"].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}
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
export function RichContent({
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
/** Controlled block editor. The owner supplies IDs, persistence, validation and publication. */
export function RichContentEditor({
  label: labelProp,
  blocks,
  onChange,
  createId,
  disabled = false,
  readOnly = false,
  resources = [],
  renderResource,
}: {
  label?: string;
  blocks: readonly ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
  createId: () => string;
  disabled?: boolean;
  readOnly?: boolean;
  resources?: readonly ContentResourceOption[];
  renderResource?: (id: string) => ReactNode;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.content.editor;
  const id = useId(),
    locked = disabled || readOnly;
  const [selection, setSelection] = useState<{ id: string; start: number; end: number; quote: string } | null>(null);
  function capture(blockId: string, t: HTMLTextAreaElement) {
    if (locked) return;
    const start = t.selectionStart,
      end = t.selectionEnd,
      quote = t.value.slice(start, end);
    setSelection((previous) =>
      end <= start
        ? null
        : previous?.id === blockId && previous.start === start && previous.end === end && previous.quote === quote
          ? previous
          : { id: blockId, start, end, quote },
    );
  }
  const blockControls = useRef(new Map<string, HTMLButtonElement>());
  const addControl = useRef<HTMLButtonElement>(null);
  const pendingRemoval = useRef<{ id: string; index: number; trigger: HTMLButtonElement } | null>(null);
  useLayoutEffect(() => {
    const pending = pendingRemoval.current;
    if (!pending || blocks.some((block) => block.id === pending.id)) return;
    pendingRemoval.current = null;
    // An asynchronous owner update must not steal focus from another control.
    if (document.activeElement !== document.body && document.activeElement !== pending.trigger) return;
    const next = blocks[Math.min(pending.index, blocks.length - 1)];
    (next ? blockControls.current.get(next.id) : addControl.current)?.focus();
  }, [blocks]);
  function update(blockId: string, change: Partial<ContentBlock>) {
    if (!locked) onChange(blocks.map((block) => (block.id === blockId ? { ...block, ...change } : block)));
  }
  function move(index: number, offset: number) {
    if (locked || index + offset < 0 || index + offset >= blocks.length) return;
    const next = [...blocks];
    const item = next.splice(index, 1)[0];
    if (item) {
      next.splice(index + offset, 0, item);
      onChange(next);
    }
  }
  return (
    <section aria-labelledby={id} className="min-w-0">
      <Stack>
        <Typography id={id} as="h2" variant="subheading">
          {label}
        </Typography>
        {readOnly ? (
          <RichContent blocks={blocks} renderResource={renderResource} />
        ) : (
          <>
            {!blocks.length && <p className="text-sm text-muted-foreground">{strings.content.noBlocks}</p>}
            {blocks.map((block, index) => (
              <Surface key={block.id} tone="panel" padding="standard">
                <Stack gap="compact">
                  <Inline justify="between">
                    <Typography as="h3" variant="subheading">
                      {strings.content.block(index + 1)}
                    </Typography>
                    <Inline>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={locked || index === 0}
                        aria-label={strings.content.moveBlockUp(index + 1)}
                        onClick={() => move(index, -1)}
                      >
                        {strings.common.moveUp}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={locked || index === blocks.length - 1}
                        aria-label={strings.content.moveBlockDown(index + 1)}
                        onClick={() => move(index, 1)}
                      >
                        {strings.common.moveDown}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={locked}
                        ref={(node) => {
                          if (node) blockControls.current.set(block.id, node);
                          else blockControls.current.delete(block.id);
                        }}
                        aria-label={strings.content.removeBlock(index + 1)}
                        onClick={(event) => {
                          pendingRemoval.current = { id: block.id, index, trigger: event.currentTarget };
                          onChange(blocks.filter((entry) => entry.id !== block.id));
                        }}
                      >
                        {strings.common.remove}
                      </Button>
                    </Inline>
                  </Inline>
                  <Field label={strings.content.blockPart(index + 1, strings.content.part_type)}>
                    <Select
                      value={block.kind}
                      disabled={locked}
                      onChange={(event) => update(block.id, { kind: event.target.value as ContentBlockKind })}
                    >
                      {kinds.map((kind) => (
                        <option key={kind} value={kind}>
                          {strings.status.blockType[kind]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  {block.kind === "disclosure" && (
                    <Field label={strings.content.blockPart(index + 1, strings.content.part_title)}>
                      <Input
                        value={block.title ?? ""}
                        disabled={locked}
                        onChange={(event) => update(block.id, { title: event.target.value })}
                      />
                    </Field>
                  )}
                  {block.kind === "link" && (
                    <Field
                      label={strings.content.blockPart(index + 1, strings.content.part_url)}
                      error={block.href && !safeLink(block.href) ? strings.content.urlHint : undefined}
                    >
                      <Input
                        value={block.href ?? ""}
                        disabled={locked}
                        onChange={(event) => update(block.id, { href: event.target.value })}
                      />
                    </Field>
                  )}
                  {block.kind === "resource" && (
                    <Field label={strings.content.blockPart(index + 1, strings.content.part_resource)}>
                      <Select
                        value={block.resourceId ?? ""}
                        disabled={locked}
                        onChange={(event) => update(block.id, { resourceId: event.target.value })}
                      >
                        <option value="">{strings.content.chooseResource}</option>
                        {block.resourceId && !resources.some((r) => r.id === block.resourceId) && (
                          <option value={block.resourceId} disabled>
                            {strings.content.previousResourceUnavailable}
                          </option>
                        )}
                        {resources.map((r) => (
                          <option key={r.id} value={r.id} disabled={r.disabled}>
                            {r.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  )}
                  <Field
                    label={strings.content.blockPart(index + 1, strings.content.part_text)}
                    description={
                      block.kind === "bulletList" || block.kind === "numberedList"
                        ? strings.content.listHint
                        : undefined
                    }
                  >
                    <Textarea
                      value={block.text}
                      disabled={locked}
                      rows={3}
                      onChange={(event) => {
                        setSelection(null);
                        update(block.id, { text: event.target.value, marks: [] });
                      }}
                      onSelect={(event) => capture(block.id, event.currentTarget)}
                      onKeyUp={(event) => capture(block.id, event.currentTarget)}
                      onPointerUp={(event) => capture(block.id, event.currentTarget)}
                    />
                  </Field>
                  {["paragraph", "heading", "quote", "link", "disclosure"].includes(block.kind) && (
                    <div
                      role="group"
                      aria-label={strings.content.blockPart(index + 1, strings.content.part_formatting)}
                    >
                      <Inline>
                        {(["plain", "strong", "italic"] as const).map((emphasis) => (
                          <Button
                            key={emphasis}
                            variant={(block.emphasis ?? "plain") === emphasis ? "outline-selected" : "outline"}
                            size="sm"
                            disabled={locked}
                            aria-pressed={(block.emphasis ?? "plain") === emphasis}
                            onClick={() => update(block.id, { emphasis })}
                          >
                            {emphasis === "plain"
                              ? strings.content.emphasisPlain
                              : emphasis === "strong"
                                ? strings.content.emphasisStrong
                                : strings.content.emphasisItalic}
                          </Button>
                        ))}
                      </Inline>
                      <Inline>
                        {(["strong", "italic"] as const).map((kind) => (
                          <Button
                            key={kind}
                            variant="outline"
                            size="sm"
                            disabled={
                              locked ||
                              selection?.id !== block.id ||
                              block.text.slice(selection.start, selection.end) !== selection.quote
                            }
                            onClick={() => {
                              if (
                                selection?.id !== block.id ||
                                block.text.slice(selection.start, selection.end) !== selection.quote
                              )
                                return;
                              const { start, end, quote } = selection;
                              update(block.id, {
                                marks: [
                                  ...(block.marks ?? []).filter((mark) => mark.end <= start || mark.start >= end),
                                  { start, end, quote, kind },
                                ],
                              });
                            }}
                          >
                            {kind === "strong" ? "Bold selection" : "Italic selection"}
                          </Button>
                        ))}
                        {!!block.marks?.length && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={locked}
                            onClick={() => update(block.id, { marks: [] })}
                          >
                            {strings.content.clearFormatting}
                          </Button>
                        )}
                      </Inline>
                      <p className="text-xs text-muted-foreground">{strings.content.formattingHint}</p>
                    </div>
                  )}
                </Stack>
              </Surface>
            ))}
            <Button
              ref={addControl}
              className="self-start"
              variant="outline"
              disabled={locked}
              onClick={() => onChange([...blocks, { id: createId(), kind: "paragraph", text: "" }])}
            >
              {strings.content.addBlock}
            </Button>
          </>
        )}
      </Stack>
    </section>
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
            <RichContent blocks={revision.blocks} label={strings.content.contentOf(title)} />
          </Stack>
        </Surface>
      ))}
    </div>
  );
}
