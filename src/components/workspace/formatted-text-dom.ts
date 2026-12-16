import { safeLink, type FormattedContentBlock } from "./rich-content-model";

type Mark = NonNullable<FormattedContentBlock["marks"]>[number];
type MarkKind = Mark["kind"];
const markTags: Record<MarkKind, "strong" | "em" | "u" | "a" | "span"> = {
  strong: "strong",
  italic: "em",
  underline: "u",
  link: "a",
  mention: "span",
};
const tagMarks: Record<string, MarkKind> = { B: "strong", STRONG: "strong", I: "italic", EM: "italic", U: "underline" };

/** Identity of the content alone: block ids and key order do not count as a change. */
export function contentKey(blocks: readonly FormattedContentBlock[]) {
  return JSON.stringify(
    blocks.map((block) => [
      block.kind,
      block.text,
      (block.marks ?? [])
        .map((mark) => [mark.kind, mark.start, mark.end, mark.href ?? "", mark.mentionId ?? ""])
        .sort(),
    ]),
  );
}

/** Build nodes one by one. Stored text is only ever assigned as text, never parsed as markup. */
export function writeContent(root: HTMLElement, blocks: readonly FormattedContentBlock[]) {
  const nodes: HTMLElement[] = [];
  for (const block of blocks) {
    const list = block.kind === "bulletList" ? "ul" : block.kind === "numberedList" ? "ol" : undefined;
    if (!list) {
      const element = document.createElement(
        block.kind === "heading" ? "h3" : block.kind === "quote" ? "blockquote" : "p",
      );
      writeText(element, block, 0, block.text.length);
      nodes.push(element);
      continue;
    }
    const element = document.createElement(list);
    let offset = 0;
    for (const line of block.text.split("\n")) {
      const item = document.createElement("li");
      writeText(item, block, offset, offset + line.length);
      element.append(item);
      offset += line.length + 1;
    }
    nodes.push(element);
  }
  if (!nodes.length) {
    const empty = document.createElement("p");
    empty.append(document.createElement("br"));
    nodes.push(empty);
  }
  root.replaceChildren(...nodes);
}

function writeText(parent: HTMLElement, block: FormattedContentBlock, from: number, to: number) {
  const marks = (block.marks ?? []).filter((mark) => mark.start < to && mark.end > from);
  const edges = [...new Set([from, to, ...marks.flatMap((mark) => [mark.start, mark.end])])]
    .filter((edge) => edge >= from && edge <= to)
    .sort((a, b) => a - b);
  for (let index = 0; index < edges.length - 1; index++) {
    const start = edges[index]!;
    const end = edges[index + 1]!;
    let target = parent;
    for (const mark of marks.filter((item) => item.start <= start && item.end >= end)) {
      const element = document.createElement(markTags[mark.kind]);
      if (mark.kind === "link") {
        const href = safeLink(mark.href);
        if (!href) continue;
        element.setAttribute("href", href);
      }
      if (mark.kind === "mention") {
        if (!mark.mentionId) continue;
        element.dataset.mentionId = mark.mentionId;
      }
      target.append(element);
      target = element;
    }
    target.append(block.text.slice(start, end));
  }
  if (!parent.hasChildNodes()) parent.append(document.createElement("br"));
}

type Active = Partial<Record<MarkKind, string>>;
type Draft = { kind: FormattedContentBlock["kind"]; text: string; marks: Omit<Mark, "quote">[] };

/** Read only the structure Brentwood can store; every other element contributes its text. */
export function readContent(root: HTMLElement): FormattedContentBlock[] {
  const drafts: Draft[] = [];
  let current: Draft | undefined;
  const open = (kind: FormattedContentBlock["kind"]) => {
    current = { kind, text: "", marks: [] };
    drafts.push(current);
  };

  function add(text: string, active: Active) {
    if (!text) return;
    if (!current) open("paragraph");
    const draft = current!;
    const start = draft.text.length;
    draft.text += text;
    for (const [kind, value] of Object.entries(active) as [MarkKind, string][]) {
      const last = draft.marks.filter((mark) => mark.kind === kind).at(-1);
      if (
        last &&
        last.end === start &&
        (last.href ?? "") === (kind === "link" ? value : "") &&
        (last.mentionId ?? "") === (kind === "mention" ? value : "")
      )
        last.end = draft.text.length;
      else
        draft.marks.push({
          kind,
          start,
          end: draft.text.length,
          ...(kind === "link" ? { href: value } : {}),
          ...(kind === "mention" ? { mentionId: value } : {}),
        });
    }
  }

  function visit(node: Node, active: Active, inItem: boolean) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent ?? "").replace(/\u00a0/g, " ");
      return add(inItem ? text.replace(/\n/g, " ") : text, active);
    }
    if (!(node instanceof HTMLElement)) return;
    const each = (next: Active, item = inItem) => node.childNodes.forEach((child) => visit(child, next, item));
    if (node.tagName === "BR") return add(inItem ? " " : "\n", active);
    if (/^(UL|OL)$/.test(node.tagName)) {
      const kind = node.tagName === "UL" ? "bulletList" : "numberedList";
      const outer = current;
      // A nested list continues the list it belongs to.
      if (!inItem) open(kind);
      const list = inItem ? outer! : current!;
      for (const item of Array.from(node.children)) {
        current = list;
        if (list.text) list.text += "\n";
        item.childNodes.forEach((child) => visit(child, active, true));
        // An empty item ends with the placeholder break browsers insert.
        if (list.text.endsWith(" ") && item.lastChild?.nodeName === "BR") list.text = list.text.slice(0, -1);
      }
      if (!inItem) current = undefined;
      return;
    }
    if (/^(P|DIV|H[1-6]|BLOCKQUOTE|LI)$/.test(node.tagName) && !inItem) {
      // Browsers may leave a list or paragraph inside another one; the wrapper is not content of its own.
      if (node.querySelector("p,div,ul,ol,h1,h2,h3,h4,h5,h6")) current = undefined;
      else open(/^H/.test(node.tagName) ? "heading" : node.tagName === "BLOCKQUOTE" ? "quote" : "paragraph");
      each(active);
      current = undefined;
      return;
    }
    const next = { ...active };
    const kind = tagMarks[node.tagName];
    if (kind) next[kind] = "";
    if (node.tagName === "A") {
      const href = safeLink(node.getAttribute("href") ?? undefined);
      if (href) next.link = href;
    }
    if (node.dataset.mentionId) next.mention = node.dataset.mentionId;
    each(next);
  }
  root.childNodes.forEach((node) => visit(node, {}, false));

  const blocks = drafts.map(({ kind, text: raw, marks }, index) => {
    const text = raw.replace(/\n+$/, "");
    const kept = marks.flatMap((mark) => {
      const end = Math.min(mark.end, text.length);
      return end > mark.start ? [{ ...mark, end, quote: text.slice(mark.start, end) }] : [];
    });
    return { id: "block-" + (index + 1), kind, text, ...(kept.length ? { marks: kept } : {}) };
  });
  return blocks.some((block) => block.text.trim()) ? blocks : [];
}
