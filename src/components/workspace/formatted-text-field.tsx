import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline } from "../ui/layout";
import { useScopedBrentwood } from "../ui/core-context";
import { contentStrings, statusStrings, commonStrings } from "../ui/pattern-strings";
import { Select } from "../ui/select";
import { Toolbar } from "../ui/toolbar";
import { cn } from "../../lib/utils";
import { DeferredContent } from "./deferred-feature-boundary";
import { safeLink, type ContentMention, type FormattedContentBlock } from "./rich-content-model";

const scopedStrings = { content: contentStrings, status: statusStrings, common: commonStrings };

export type FormattedTextFieldProps = {
  /** Optional control id used by validation summaries and focus management. */
  id?: string;
  /** Id of the visible heading or label that names the field. */
  labelledBy: string;
  blocks: readonly FormattedContentBlock[];
  /** Receives structured blocks, never HTML. An empty field reports no blocks. */
  onChange: (blocks: FormattedContentBlock[]) => void;
  placeholder?: string;
  describedBy?: string;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** Optional block styles and caller-authorized people who can be mentioned inline. */
  features?: readonly ("headings" | "quotes")[];
  mentions?: readonly ContentMention[];
  /** Writing area before it grows with its content. */
  size?: "compact" | "standard" | "tall";
};

const loadEditor = () => import("./formatted-text-editor");
// Passed in, not imported by the lazy module, so shared code is not split into extra chunks (see rich-content.tsx).
const controls = { Button, Field, Input, Inline, Select, Toolbar, cn, safeLink };

/**
 * Formatted writing in one continuous field: paragraphs, headings, lists, links and emphasis.
 * The browser edits the text; the owner only ever receives and supplies FormattedContentBlock values,
 * so pasted or stored markup is never interpreted. Read the result with RichContentViewer.
 * The editor loads on demand, like RichContentEditor.
 */
export function FormattedTextField(props: FormattedTextFieldProps) {
  const { strings } = useScopedBrentwood(scopedStrings);
  return <DeferredContent load={loadEditor} props={{ ...props, controls, strings }} />;
}
