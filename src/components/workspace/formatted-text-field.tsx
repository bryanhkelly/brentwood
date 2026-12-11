import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline } from "../ui/layout";
import { useBrentwood } from "../ui/provider";
import { Select } from "../ui/select";
import { Toolbar } from "../ui/toolbar";
import { cn } from "../../lib/utils";
import { DeferredContent } from "./deferred-feature-boundary";
import { safeLink, type FormattedContentBlock } from "./rich-content-model";

export type FormattedTextFieldProps = {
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
  /** Writing area before it grows with its content. */
  size?: "standard" | "tall";
};

const loadEditor = () => import("./formatted-text-editor");
// Passed in, not imported by the lazy module, so shared code is not split into extra chunks (see rich-content.tsx).
const controls = { Button, Field, Input, Inline, Select, Toolbar, cn, safeLink };
export type FormattedTextControls = typeof controls;
export type FormattedTextStrings = ReturnType<typeof useBrentwood>["strings"];

/**
 * Formatted writing in one continuous field: paragraphs, headings, lists, links and emphasis.
 * The browser edits the text; the owner only ever receives and supplies FormattedContentBlock values,
 * so pasted or stored markup is never interpreted. Read the result with RichContentViewer.
 * The editor loads on demand, like RichContentEditor.
 */
export function FormattedTextField(props: FormattedTextFieldProps) {
  const { strings } = useBrentwood();
  return <DeferredContent load={loadEditor} props={{ ...props, controls, strings }} />;
}
