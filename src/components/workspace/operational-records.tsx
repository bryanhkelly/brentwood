import { type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { SegmentedControl } from "../ui/segmented-control";
import { Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { SelectionCard } from "./selection-card";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { RecordFacts } from "./record-layout";
import { Notice } from "./notice";
import { EmptyState } from "./empty-state";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { useScopedBrentwood } from "../ui/core-context";
import { operationsStrings, commonStrings, statusStrings } from "../ui/pattern-strings";
import { RecordList, RecordRow } from "./record-list";
import { RecordCommand } from "./record-command";
import { DeferredContent } from "./deferred-feature-boundary";
import type {
  OperationalRecordsControls,
  StructuralTemplatePickerContentProps,
  RecipientConsentCollectionContentProps,
} from "./operational-records-content";

const scopedStrings = { operations: operationsStrings, common: commonStrings, status: statusStrings };

export type StructuralTemplateOption = {
  id: string;
  label: string;
  description?: string;
  thumbnail?: ReactNode;
  disabled?: boolean;
};
export type TemplatePreviewMode = "desktop" | "mobile";

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: OperationalRecordsControls = {
  useScopedBrentwood,
  scopedStrings,
  Typography,
  Stack,
  SelectionCard,
  EmptyState,
  Panel,
  Field,
  Select,
  SegmentedControl,
  QueryState,
  pageQueryProps,
  RecordList,
  RecordRow,
  StatusBadge,
  RecordCommand,
};

const loadStructuralTemplatePicker = () =>
  import("./operational-records-content").then((module) => ({ default: module.StructuralTemplatePicker }));
/** Administrative preview only. Structure, pages and preview renderer are caller-owned;
 * no public-site templates, brand palettes, fonts or content are embedded here. */
export function StructuralTemplatePicker(props: StructuralTemplatePickerContentProps) {
  return <DeferredContent load={loadStructuralTemplatePicker} props={{ ...props, controls }} />;
}
export type ReadinessRequirement = {
  id: string;
  label: string;
  state: "ready" | "pending" | "blocked" | "unavailable";
  detail?: string;
  sourceLabel?: string;
  reviewAllowed?: boolean;
};
const readinessLabels: Record<ReadinessRequirement["state"], { tone: StatusTone }> = {
  ready: { tone: "success" },
  pending: { tone: "info" },
  blocked: { tone: "attention" },
  unavailable: { tone: "neutral" },
};
/** Independently observed requirements; no aggregate approval or publication inferred. */
export function ReadinessRequirements({
  title: titleProp,
  items,
  onReview,
  onRefresh,
  refreshing = false,
  disabled = false,
  description,
}: {
  title?: string;
  items: readonly ReadinessRequirement[];
  onReview?: (id: string) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  disabled?: boolean;
  description?: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const title = titleProp ?? strings.operations.readiness;
  return (
    <Panel
      title={title}
      description={description}
      actions={
        onRefresh && (
          <Button
            variant="outline"
            size="sm"
            disabled={disabled || refreshing}
            loading={refreshing}
            loadingLabel={strings.common.refreshing}
            onClick={onRefresh}
          >
            {strings.operations.refreshReadiness}
          </Button>
        )
      }
    >
      <RecordList presentation="plain" empty={strings.operations.noRequirements}>
        {items.map((item) => (
          <RecordRow
            key={item.id}
            title={item.label}
            headingLevel="h3"
            detail={item.sourceLabel}
            status={
              <StatusBadge tone={readinessLabels[item.state].tone}>{strings.status.readiness[item.state]}</StatusBadge>
            }
            actions={
              item.reviewAllowed &&
              onReview && (
                <RecordCommand
                  label={strings.common.review}
                  disabled={disabled}
                  name={strings.common.reviewItem(item.label)}
                  onClick={() => onReview(item.id)}
                />
              )
            }
          >
            {item.detail && <Typography as="p">{item.detail}</Typography>}
          </RecordRow>
        ))}
      </RecordList>
    </Panel>
  );
}
export type RecipientConsentItem = {
  id: string;
  label: string;
  state: "recorded" | "suppressed" | "unknown" | "withdrawn";
  sourceLabel?: string;
  dateLabel?: string;
  detail?: string;
  removeAllowed?: boolean;
  withdrawAllowed?: boolean;
};

const loadRecipientConsentCollection = () =>
  import("./operational-records-content").then((module) => ({ default: module.RecipientConsentCollection }));
/** Removal from a list and consent withdrawal are separate review intents. */
export function RecipientConsentCollection(props: RecipientConsentCollectionContentProps) {
  return <DeferredContent load={loadRecipientConsentCollection} props={{ ...props, controls }} />;
}
export type OperationalFactState = {
  id: string;
  label: string;
  value: ReactNode;
  stateLabel?: string;
  tone?: StatusTone;
  detail?: string;
};
/** Independently sourced commercial and operating facts. No summing, settlement,
 * entitlement, registration, publication or approval inference. */
export function OperationalFactSummary({
  title,
  description,
  facts,
  notice,
  actions,
}: {
  title: string;
  description?: string;
  facts: readonly OperationalFactState[];
  notice?: string;
  actions?: ReactNode;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  return (
    <Panel title={title} description={description}>
      <Stack>
        {!facts.length ? (
          <EmptyState title={strings.operations.noFacts} />
        ) : (
          <ul className="grid min-w-0 gap-3 sm:grid-cols-2">
            {facts.map((fact) => (
              <li key={fact.id} className="min-w-0">
                <Surface tone="subtle" padding="standard">
                  <Stack gap="compact">
                    <RecordFacts columns={1} items={[{ label: fact.label, value: fact.value }]} />
                    {fact.stateLabel && <StatusBadge tone={fact.tone ?? "neutral"}>{fact.stateLabel}</StatusBadge>}
                    {fact.detail && (
                      <Typography as="p" variant="caption" tone="muted">
                        {fact.detail}
                      </Typography>
                    )}
                  </Stack>
                </Surface>
              </li>
            ))}
          </ul>
        )}
        {notice && <Notice announcement="off">{notice}</Notice>}
        {actions}
      </Stack>
    </Panel>
  );
}
