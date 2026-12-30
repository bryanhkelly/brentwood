import { type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { RecordFacts } from "./record-layout";
import { StatusBadge } from "./workspace-panel";
import { AttachmentCollection, type AttachmentItem } from "./file-uploader";
import { SelectionCard } from "./selection-card";
import { useBrentwood } from "../ui/full-context";
import { RecordList, RecordRow } from "./record-list";
import { RecordCommand } from "./record-command";
import { useFormValidation } from "./form";
import { DeferredContent } from "./deferred-feature-boundary";
import type {
  RecordWorkflowControls,
  RecordVersionHistoryContentProps,
  RecordChangeComparisonContentProps,
  WorkflowDecisionFieldsContentProps,
  EvidenceRecordCollectionContentProps,
} from "./record-workflow-content";

export type RecordVersionItem = {
  id: string;
  label: string;
  state: "draft" | "current" | "superseded" | "withdrawn";
  dateLabel: string;
  authorLabel?: string;
  supersedesLabel?: string;
  reason?: string;
  viewAllowed?: boolean;
};

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: RecordWorkflowControls = {
  useBrentwood,
  RecordList,
  RecordRow,
  StatusBadge,
  RecordCommand,
  Typography,
  RecordFacts,
  useFormValidation,
  Stack,
  SelectionCard,
  Field,
  Textarea,
  Button,
  AttachmentCollection,
};

const loadRecordVersionHistory = () =>
  import("./record-workflow-content").then((module) => ({ default: module.RecordVersionHistory }));
/** Historical identity and relationships are supplied by the authoritative reader, not inferred. */
export function RecordVersionHistory(props: RecordVersionHistoryContentProps) {
  return <DeferredContent load={loadRecordVersionHistory} props={{ ...props, controls }} />;
}
export type RecordComparisonField = {
  id: string;
  label: string;
  before: ReactNode;
  after: ReactNode;
  change: "unchanged" | "changed" | "added" | "removed";
};

const loadRecordChangeComparison = () =>
  import("./record-workflow-content").then((module) => ({ default: module.RecordChangeComparison }));
/** Explicitly supplied field changes; does not compare React nodes or calculate business deltas. */
export function RecordChangeComparison(props: RecordChangeComparisonContentProps) {
  return <DeferredContent load={loadRecordChangeComparison} props={{ ...props, controls }} />;
}
export type WorkflowDecision = {
  id: string;
  label: string;
  description?: string;
  allowed: boolean;
  disabledReason?: string;
  requiresReason?: boolean;
  destructive?: boolean;
};

const loadWorkflowDecisionFields = () =>
  import("./record-workflow-content").then((module) => ({ default: module.WorkflowDecisionFields }));
/** Controlled transition request, not an approval engine. Confirmation and resulting status are owner-owned. */
export function WorkflowDecisionFields(props: WorkflowDecisionFieldsContentProps) {
  return <DeferredContent load={loadWorkflowDecisionFields} props={{ ...props, controls }} />;
}
export type EvidenceRecordItem = {
  id: string;
  title: string;
  description?: string;
  sourceLabel?: string;
  dateLabel?: string;
  state: "provided" | "verified" | "rejected" | "unavailable";
  attachments?: readonly AttachmentItem[];
  reviewAllowed?: boolean;
};

const loadEvidenceRecordCollection = () =>
  import("./record-workflow-content").then((module) => ({ default: module.EvidenceRecordCollection }));
/** Source evidence and verification outcomes are displayed exactly as supplied. */
export function EvidenceRecordCollection(props: EvidenceRecordCollectionContentProps) {
  return <DeferredContent load={loadEvidenceRecordCollection} props={{ ...props, controls }} />;
}
