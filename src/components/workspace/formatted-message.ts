import type { FormattedContentBlock } from "./rich-content-model";

export type FormattedMessageDraft = {
  body: string;
  /** Structured equivalent of body for formatted composition. Plain text remains available for search and legacy projections. */
  content?: readonly FormattedContentBlock[];
};

export function formattedMessageBody(blocks: readonly FormattedContentBlock[]) {
  return blocks.map((block) => block.text).join("\n\n");
}

export function formattedMessageBlocks(
  body: string,
  content?: readonly FormattedContentBlock[],
): readonly FormattedContentBlock[] {
  if (content) return content;
  return body
    .split(/\n{2,}/)
    .filter((text) => text.trim())
    .map((text, index) => ({ id: "message-block-" + (index + 1), kind: "paragraph" as const, text }));
}

export function changeFormattedMessage<T extends FormattedMessageDraft>(
  value: T,
  content: readonly FormattedContentBlock[],
): T {
  return { ...value, body: formattedMessageBody(content), content };
}
