import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AtSign, Bold, Italic, Link2, List, ListOrdered, Quote, Redo2, Underline, Undo2 } from "lucide-react";
import { contentKey, readContent, writeContent } from "./formatted-text-dom";
import type { Button } from "../ui/button";
import type { Field } from "../ui/field";
import type { Input } from "../ui/input";
import type { Inline } from "../ui/layout";
import type { useBrentwood } from "../ui/full-context";
import type { Select } from "../ui/select";
import type { Toolbar } from "../ui/toolbar";
import type { cn } from "../../lib/utils";
import type { safeLink } from "./rich-content-model";
import type { FormattedTextFieldProps } from "./formatted-text-field";

type FormattedTextControls = {
  Button: typeof Button;
  Field: typeof Field;
  Input: typeof Input;
  Inline: typeof Inline;
  Select: typeof Select;
  Toolbar: typeof Toolbar;
  cn: typeof cn;
  safeLink: typeof safeLink;
};
type FormattedTextStrings = Pick<ReturnType<typeof useBrentwood>["strings"], "content" | "status" | "common">;

type Formatting = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  list: string;
  heading: boolean;
  quote: boolean;
  link: boolean;
};
const noFormatting: Formatting = {
  bold: false,
  italic: false,
  underline: false,
  list: "",
  heading: false,
  quote: false,
  link: false,
};

function Tool({
  Button,
  label,
  pressed,
  disabled,
  onClick,
  children,
}: {
  Button: FormattedTextControls["Button"];
  label: string;
  pressed?: boolean;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant={pressed ? "outline-selected" : "ghost"}
      size="icon"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      // Keep the text selected while its formatting changes.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

/**
 * Formatted writing in one continuous field: paragraphs, headings, lists, links and emphasis.
 * The browser edits the text; the owner only ever receives and supplies FormattedContentBlock values,
 * so pasted or stored markup is never interpreted. Read the result with RichContentViewer.
 */
export default function FormattedTextEditor({
  controls,
  strings,
  id: idProp,
  labelledBy,
  blocks,
  onChange,
  placeholder,
  describedBy,
  required,
  disabled = false,
  invalid,
  features = ["headings"],
  mentions = [],
  size = "standard",
}: FormattedTextFieldProps & { controls: FormattedTextControls; strings: FormattedTextStrings }) {
  const { Button, Field, Input, Inline, Select, Toolbar, cn, safeLink } = controls;
  const copy = strings.content;
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const editor = useRef<HTMLDivElement>(null);
  const shown = useRef<string | undefined>(undefined);
  const range = useRef<Range | undefined>(undefined);
  const [formatting, setFormatting] = useState(noFormatting);
  const [address, setAddress] = useState<string>();
  const [mentionId, setMentionId] = useState("");
  const linkInput = useRef<HTMLInputElement>(null);
  const linking = address !== undefined;
  const key = contentKey(blocks);
  useEffect(() => {
    if (linking) linkInput.current?.focus();
  }, [linking]);

  // The document is rebuilt only for a value this field did not report, so typing keeps its caret.
  useLayoutEffect(() => {
    if (!editor.current || shown.current === key) return;
    shown.current = key;
    range.current = undefined;
    writeContent(editor.current, blocks);
  });

  useEffect(() => {
    const track = () => {
      const root = editor.current;
      const selection = document.getSelection();
      if (!root || !selection?.rangeCount || !root.contains(selection.anchorNode)) return;
      range.current = selection.getRangeAt(0).cloneRange();
      const anchor = selection.anchorNode!;
      const element = anchor instanceof Element ? anchor : anchor.parentElement;
      const list = element?.closest("ul,ol");
      setFormatting({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        list: list && root.contains(list) ? list.tagName : "",
        heading: !!element?.closest("h3"),
        quote: !!element?.closest("blockquote"),
        link: !!element?.closest("a"),
      });
    };
    document.addEventListener("selectionchange", track);
    return () => document.removeEventListener("selectionchange", track);
  }, []);

  function report() {
    const next = readContent(editor.current!);
    shown.current = contentKey(next);
    if (shown.current !== key) onChange(next);
  }

  function restoreSelection() {
    const root = editor.current!;
    root.focus();
    const selection = document.getSelection();
    if (!selection) return;
    if (range.current && root.contains(range.current.startContainer)) {
      selection.removeAllRanges();
      selection.addRange(range.current);
    }
  }

  function run(command: string, value?: string) {
    restoreSelection();
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(command, false, value);
    report();
  }

  function addMention() {
    const mention = mentions.find((item) => item.id === mentionId && !item.disabled);
    if (!mention || disabled) return;
    const root = editor.current!;
    restoreSelection();
    const selection = document.getSelection()!;
    const current = selection.rangeCount ? selection.getRangeAt(0) : undefined;
    const insertion = current && root.contains(current.startContainer) ? current : document.createRange();
    if (!current || !root.contains(current.startContainer)) {
      insertion.selectNodeContents(root);
      insertion.collapse(false);
    }
    const element = document.createElement("span");
    element.dataset.mentionId = mention.id;
    element.textContent = "@" + mention.label;
    insertion.deleteContents();
    insertion.insertNode(element);
    insertion.setStartAfter(element);
    insertion.collapse(true);
    selection.removeAllRanges();
    selection.addRange(insertion);
    range.current = insertion.cloneRange();
    report();
    setMentionId("");
  }

  const href = safeLink(address);
  function addLink() {
    if (!href) return;
    setAddress(undefined);
    if (range.current && !range.current.collapsed) return run("createLink", href);
    // Nothing is selected: the address becomes its own link text.
    const link = document.createElement("a");
    link.href = href;
    link.textContent = address!.trim();
    run("insertHTML", link.outerHTML);
  }

  return (
    <div className={cn("min-w-0 border bg-card", invalid ? "border-destructive" : "border-input")}>
      <Toolbar label={copy.textFormatting} className="gap-0 border-b border-border bg-background p-1">
        {features.includes("headings") && (
          <div className="w-32">
            <Select
              aria-label={copy.textStyle}
              value={formatting.heading ? "h3" : "p"}
              disabled={disabled || !!formatting.list || formatting.quote}
              onChange={(event) => run("formatBlock", event.target.value)}
            >
              <option value="p">{strings.status.blockType.paragraph}</option>
              <option value="h3">{strings.status.blockType.heading}</option>
            </Select>
          </div>
        )}
        <Tool
          Button={Button}
          label={copy.emphasisStrong}
          disabled={disabled}
          pressed={formatting.bold}
          onClick={() => run("bold")}
        >
          <Bold aria-hidden="true" />
        </Tool>
        <Tool
          Button={Button}
          label={copy.emphasisItalic}
          disabled={disabled}
          pressed={formatting.italic}
          onClick={() => run("italic")}
        >
          <Italic aria-hidden="true" />
        </Tool>
        <Tool
          Button={Button}
          label={copy.emphasisUnderline}
          disabled={disabled}
          pressed={formatting.underline}
          onClick={() => run("underline")}
        >
          <Underline aria-hidden="true" />
        </Tool>
        {features.includes("quotes") && (
          <Tool
            Button={Button}
            label={strings.status.blockType.quote}
            disabled={disabled || !!formatting.list}
            pressed={formatting.quote}
            onClick={() => run("formatBlock", formatting.quote ? "p" : "blockquote")}
          >
            <Quote aria-hidden="true" />
          </Tool>
        )}
        <Tool
          Button={Button}
          label={strings.status.blockType.bulletList}
          disabled={disabled}
          pressed={formatting.list === "UL"}
          onClick={() => run("insertUnorderedList")}
        >
          <List aria-hidden="true" className="rtl:-scale-x-100" />
        </Tool>
        <Tool
          Button={Button}
          label={strings.status.blockType.numberedList}
          disabled={disabled}
          pressed={formatting.list === "OL"}
          onClick={() => run("insertOrderedList")}
        >
          <ListOrdered aria-hidden="true" />
        </Tool>
        <Tool
          Button={Button}
          label={strings.status.blockType.link}
          disabled={disabled}
          pressed={formatting.link}
          onClick={() => (formatting.link ? run("unlink") : setAddress(linking ? undefined : "https://"))}
        >
          <Link2 aria-hidden="true" />
        </Tool>
        {mentions.length > 0 && (
          <>
            <div className="w-44">
              <Select
                aria-label={copy.mention}
                value={mentionId}
                disabled={disabled}
                onChange={(event) => setMentionId(event.target.value)}
              >
                <option value="">{copy.chooseMention}</option>
                {mentions.map((mention) => (
                  <option key={mention.id} value={mention.id} disabled={mention.disabled}>
                    {mention.label}
                  </option>
                ))}
              </Select>
            </div>
            <Tool Button={Button} label={copy.addMention} disabled={disabled || !mentionId} onClick={addMention}>
              <AtSign aria-hidden="true" />
            </Tool>
          </>
        )}
        <Tool Button={Button} label={copy.undo} disabled={disabled} onClick={() => run("undo")}>
          <Undo2 aria-hidden="true" className="rtl:-scale-x-100" />
        </Tool>
        <Tool Button={Button} label={copy.redo} disabled={disabled} onClick={() => run("redo")}>
          <Redo2 aria-hidden="true" className="rtl:-scale-x-100" />
        </Tool>
      </Toolbar>
      {linking && (
        <div className="border-b border-border p-[var(--space-standard)]">
          <Field label={copy.linkAddress} description={copy.urlHint}>
            <Input
              type="url"
              ref={linkInput}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== "Escape") return;
                event.preventDefault();
                if (event.key === "Enter") return addLink();
                setAddress(undefined);
                restoreSelection();
              }}
            />
          </Field>
          <Inline className="mt-[var(--space-compact)]">
            <Button type="button" size="sm" disabled={!href} onClick={addLink}>
              {copy.addLink}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setAddress(undefined);
                restoreSelection();
              }}
            >
              {strings.common.cancel}
            </Button>
          </Inline>
        </div>
      )}
      <div className="relative min-w-0">
        {!blocks.length && placeholder && (
          <p
            id={id + "-placeholder"}
            className="pointer-events-none absolute inset-x-0 top-0 p-[var(--space-standard)] text-muted-foreground"
          >
            {placeholder}
          </p>
        )}
        <div
          ref={editor}
          id={id}
          role="textbox"
          tabIndex={disabled ? -1 : 0}
          aria-multiline="true"
          aria-labelledby={labelledBy}
          aria-describedby={
            [describedBy, !blocks.length && placeholder && id + "-placeholder"].filter(Boolean).join(" ") || undefined
          }
          aria-required={required}
          aria-invalid={invalid}
          aria-disabled={disabled}
          contentEditable={!disabled}
          suppressContentEditableWarning
          className={cn(
            "can-formatted-text p-[var(--space-standard)] v7-focus-boundary",
            size === "tall" ? "min-h-96" : size === "compact" ? "min-h-24" : "min-h-48",
            disabled && "bg-muted text-muted-foreground",
          )}
          onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
          onInput={report}
          // Only text enters from outside; its formatting and markup stay behind.
          onPaste={(event) => {
            event.preventDefault();
            document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
          }}
          onDrop={(event) => event.preventDefault()}
        />
      </div>
    </div>
  );
}
