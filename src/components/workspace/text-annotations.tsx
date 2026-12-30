import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { QueryState } from "./query-state";
import { Notice } from "./notice";
import { useFormValidation } from "./form";
import { useBrentwood } from "../ui/full-context";
import { DeferredContent } from "./deferred-feature-boundary";
import type { TextAnnotationsControls, TextAnnotationPanelContentProps } from "./text-annotations-content";
export type TextAnnotationRange = { start: number; end: number; quote: string };
export type TextAnnotation = {
  id: string;
  range: TextAnnotationRange;
  comment: string;
  authorLabel: string;
  recordedLabel?: string;
};
export type TextAnnotationDraft = { range: TextAnnotationRange | null; comment: string };

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: TextAnnotationsControls = {
  useBrentwood,
  useFormValidation,
  Surface,
  Stack,
  Typography,
  QueryState,
  Field,
  Textarea,
  Notice,
  Button,
};

const loadTextAnnotationPanel = () =>
  import("./text-annotations-content").then((module) => ({ default: module.TextAnnotationPanel }));
/** Owner supplies authorized immutable revision text, annotation records and command outcome.
 * Offsets are UTF-16 textarea offsets. No persistence, release inference or PDF markup. */
export function TextAnnotationPanel(props: TextAnnotationPanelContentProps) {
  return <DeferredContent load={loadTextAnnotationPanel} props={{ ...props, controls }} />;
}
