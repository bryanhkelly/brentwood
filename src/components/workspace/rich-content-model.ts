import type { ReactNode } from "react";

export type ContentBlockKind =
  "paragraph" | "heading" | "quote" | "code" | "link" | "bulletList" | "numberedList" | "disclosure" | "resource";
export type ContentInlineMark = { start: number; end: number; quote: string; kind: "strong" | "italic" };
export type ContentResourceOption = { id: string; label: string; disabled?: boolean };
export type ContentMention = { id: string; label: string; disabled?: boolean };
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
/** A block written in FormattedTextField. Its passages can also be underlined or linked; every ContentBlock is one. */
export type FormattedContentBlock = Omit<ContentBlock, "marks"> & {
  marks?: readonly (Omit<ContentInlineMark, "kind"> & {
    kind: ContentInlineMark["kind"] | "underline" | "link" | "mention";
    /** Destination of a link passage. Unsafe destinations render as plain text. */
    href?: string;
    /** Caller-owned identity of a mention. The visible text remains ordinary escaped content. */
    mentionId?: string;
  })[];
};
export const kinds: readonly ContentBlockKind[] = [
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
export function safeLink(value?: string) {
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
export type RichContentEditorProps = {
  label?: string;
  blocks: readonly ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
  createId: () => string;
  disabled?: boolean;
  readOnly?: boolean;
  resources?: readonly ContentResourceOption[];
  renderResource?: (id: string) => ReactNode;
};
