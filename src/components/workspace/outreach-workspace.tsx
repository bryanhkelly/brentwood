import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ArtifactPreview } from "./artifact-preview";
import { Panel, StatusBadge } from "./workspace-panel";
import { SelectionCard } from "./selection-card";
import { DeferredContent } from "./deferred-feature-boundary";
import type { OutreachWorkspaceControls } from "./outreach-workspace-content";

export type OutreachDraft = {
  title: string;
  purpose: string;
  audience: string;
  relationship: string;
  recipients: readonly string[];
  focus: string;
  primaryHighlight: string;
  supportingHighlights: string;
  channels: readonly string[];
  headline: string;
  message: string;
  action: string;
  formats: readonly string[];
};

export type OutreachRecord = {
  id: number;
  content: OutreachDraft;
  brand: string;
  reviewed: boolean;
  archived: boolean;
};

export type OutreachWorkspaceProps = {
  draft: OutreachDraft;
  onDraftChange: (draft: OutreachDraft) => void;
  records: readonly OutreachRecord[];
  selected?: OutreachRecord;
  onSelect: (id: number) => void;
  onCompose: () => void;
  onSave: () => void;
  canSave: boolean;
  onReview: (id: number) => void;
  onDuplicate: (id: number) => void;
  onArchive: (id: number) => void;
  onPrepareCampaign?: (id: number) => void;
  onOpenEvents?: () => void;
  brand: string;
};

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: OutreachWorkspaceControls = {
  Grid,
  Panel,
  Stack,
  Inline,
  Button,
  Typography,
  Field,
  Input,
  Select,
  SelectionCard,
  Textarea,
  ArtifactPreview,
  StatusBadge,
};

const loadOutreachWorkspace = () =>
  import("./outreach-workspace-content").then((module) => ({ default: module.OutreachWorkspace }));
/** Contextual Launch Studio composition. The caller owns saved plans and distribution authorization. */
export function OutreachWorkspace(props: OutreachWorkspaceProps) {
  return <DeferredContent load={loadOutreachWorkspace} props={{ ...props, controls }} />;
}
