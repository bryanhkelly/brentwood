import { type ReactNode } from "react";
import { Button } from "../ui/button";
import { CheckboxField } from "./checkbox-field";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Stack, Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DirectoryTable } from "./directory-table";
import { StatusBadge } from "./workspace-panel";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { Notice } from "./notice";
import { EmptyState } from "./empty-state";
import { useBrentwood } from "../ui/full-context";
import { DeferredContent } from "./deferred-feature-boundary";
import type {
  ImportReviewControls,
  ImportPreviewContentProps,
  IdentityReconciliationPanelContentProps,
} from "./import-review-content";
export type ImportPreviewRow = {
  id: string;
  label: string;
  sourceLabel?: string;
  state: "valid" | "duplicate" | "rejected" | "unreviewed";
  detail?: ReactNode;
};

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: ImportReviewControls = {
  useBrentwood,
  StatusBadge,
  Stack,
  Typography,
  QueryState,
  pageQueryProps,
  DirectoryTable,
  EmptyState,
  CheckboxField,
  Button,
  Inline,
  Notice,
  Field,
  Select,
};

const loadImportPreview = () => import("./import-review-content").then((module) => ({ default: module.ImportPreview }));
/** Validated input preview, never an import execution result. Caller owns parsing,
 * validation, scope, exact input revision and eligibility to execute. */
export function ImportPreview(props: ImportPreviewContentProps) {
  return <DeferredContent load={loadImportPreview} props={{ ...props, controls }} />;
}
export type ReconciliationCandidate = { id: string; label: string; detail?: string; disabled?: boolean };
export type IdentityReconciliationRecord = {
  id: string;
  sourceLabel: string;
  sourceReference?: string;
  state: "unmatched" | "ambiguous" | "matched" | "approved" | "unavailable";
  candidates: readonly ReconciliationCandidate[];
};

const loadIdentityReconciliationPanel = () =>
  import("./import-review-content").then((module) => ({ default: module.IdentityReconciliationPanel }));
/** Explicit external-to-existing-identity review. Never suggests or auto-approves a match. */
export function IdentityReconciliationPanel(props: IdentityReconciliationPanelContentProps) {
  return <DeferredContent load={loadIdentityReconciliationPanel} props={{ ...props, controls }} />;
}
