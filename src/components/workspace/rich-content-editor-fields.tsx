import { useId, useLayoutEffect, useRef, useState } from "react";
import type { ContentBlock, ContentBlockKind, ContentInlineMark, RichContentEditorProps } from "./rich-content-model";
import type { BrentwoodStrings } from "../ui/provider";
import type { Button } from "../ui/button";
import type { Field } from "../ui/field";
import type { Input } from "../ui/input";
import type { Select } from "../ui/select";
import type { Textarea } from "../ui/textarea";
import type { Inline, Stack, Surface } from "../ui/layout";
import type { Typography } from "../ui/typography";
import type { kinds, safeLink } from "./rich-content-model";

type EditorControls = {
  Button: typeof Button;
  Field: typeof Field;
  Input: typeof Input;
  Select: typeof Select;
  Textarea: typeof Textarea;
  Inline: typeof Inline;
  Stack: typeof Stack;
  Surface: typeof Surface;
  Typography: typeof Typography;
  kinds: typeof kinds;
  safeLink: typeof safeLink;
};

/** Preserve formatting outside a text edit and within a formatted passage. */
function marksAfterEdit(block: ContentBlock, text: string): ContentInlineMark[] {
  const old = block.text;
  let start = 0;
  while (start < Math.min(old.length, text.length) && old[start] === text[start]) start++;
  let oldEnd = old.length;
  let newEnd = text.length;
  while (oldEnd > start && newEnd > start && old[oldEnd - 1] === text[newEnd - 1]) {
    oldEnd--;
    newEnd--;
  }
  const delta = newEnd - oldEnd;
  return (block.marks ?? []).flatMap((mark) => {
    if (mark.start < 0 || mark.end <= mark.start || old.slice(mark.start, mark.end) !== mark.quote) return [];
    let from = mark.start;
    let to = mark.end;
    if (to <= start) {
      // Before the edited range.
    } else if (from >= oldEnd) {
      from += delta;
      to += delta;
    } else if (from <= start && to >= oldEnd) {
      to += delta;
    } else if (from < start) {
      to = start;
    } else if (to > oldEnd) {
      from = newEnd;
      to += delta;
    } else {
      return [];
    }
    return to > from ? [{ ...mark, start: from, end: to, quote: text.slice(from, to) }] : [];
  });
}

/** Controlled block editor. The owner supplies IDs, persistence, validation and publication. */
export default function RichContentEditorFields({
  label: labelProp,
  blocks,
  onChange,
  createId,
  disabled = false,
  resources = [],
  controls,
  strings,
}: RichContentEditorProps & { controls: EditorControls; strings: BrentwoodStrings }) {
  const { Button, Field, Input, Select, Textarea, Inline, Stack, Surface, Typography, kinds, safeLink } = controls;
  const label = labelProp ?? strings.content.editor;
  const id = useId(),
    locked = disabled;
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
                  block.kind === "bulletList" || block.kind === "numberedList" ? strings.content.listHint : undefined
                }
              >
                <Textarea
                  value={block.text}
                  disabled={locked}
                  rows={3}
                  onChange={(event) => {
                    setSelection(null);
                    const text = event.target.value;
                    update(block.id, { text, marks: marksAfterEdit(block, text) });
                  }}
                  onSelect={(event) => capture(block.id, event.currentTarget)}
                  onKeyUp={(event) => capture(block.id, event.currentTarget)}
                  onPointerUp={(event) => capture(block.id, event.currentTarget)}
                />
              </Field>
              {["paragraph", "heading", "quote", "link", "disclosure"].includes(block.kind) && (
                <div role="group" aria-label={strings.content.blockPart(index + 1, strings.content.part_formatting)}>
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
      </Stack>
    </section>
  );
}
