import { useId } from "react";
import type { RecipientConsentItem, StructuralTemplateOption, TemplatePreviewMode } from "./operational-records";
import type { ReactNode } from "react";
import type { StatusTone } from "./workspace-panel";

import type { PatternStrings } from "../ui/pattern-strings";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type OperationalRecordsControls = {
  useScopedBrentwood: typeof import("../ui/core-context").useScopedBrentwood;
  scopedStrings: Pick<PatternStrings, "operations" | "common" | "status">;
  Typography: typeof import("../ui/typography").Typography;
  Stack: typeof import("../ui/layout").Stack;
  SelectionCard: typeof import("./selection-card").SelectionCard;
  EmptyState: typeof import("./empty-state").EmptyState;
  Panel: typeof import("./workspace-panel").Panel;
  Field: typeof import("../ui/field").Field;
  Select: typeof import("../ui/select").Select;
  SegmentedControl: typeof import("../ui/segmented-control").SegmentedControl;
  QueryState: typeof import("./query-state").QueryState;
  pageQueryProps: typeof import("./window-state").pageQueryProps;
  RecordList: typeof import("./record-list").RecordList;
  RecordRow: typeof import("./record-list").RecordRow;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
  RecordCommand: typeof import("./record-command").RecordCommand;
};

export type StructuralTemplatePickerContentProps = {
  options: readonly StructuralTemplateOption[];
  value: string;
  onChange: (id: string) => void;
  pages: readonly { id: string; label: string }[];
  page: string;
  onPageChange: (id: string) => void;
  mode: TemplatePreviewMode;
  onModeChange: (mode: TemplatePreviewMode) => void;
  preview?: ReactNode;
  disabled?: boolean;
};
export type RecipientConsentCollectionContentProps = {
  items: readonly RecipientConsentItem[];
  onReviewRemoval?: (id: string) => void;
  onReviewWithdrawal?: (id: string) => void;
  pagination?: ReactNode;
  loading?: string;
  error?: string;
  onRetry?: () => void;
  disabled?: boolean;
};

export function StructuralTemplatePicker({
  controls,
  options,
  value,
  onChange,
  pages,
  page,
  onPageChange,
  mode,
  onModeChange,
  preview,
  disabled = false,
}: StructuralTemplatePickerContentProps & { controls: OperationalRecordsControls }) {
  const {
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
  } = controls;
  const { strings } = useScopedBrentwood(scopedStrings);
  const group = useId();
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend>
        <Typography variant="subheading">{strings.operations.chooseLayout}</Typography>
      </legend>
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(15rem,20rem)_minmax(0,1fr)]">
        <Stack gap="compact">
          {options.map((option) => (
            <SelectionCard
              key={option.id}
              kind="radio"
              name={group}
              value={option.id}
              title={option.label}
              detail={option.description}
              media={option.thumbnail}
              checked={value === option.id}
              disabled={disabled || option.disabled}
              onChange={(checked) => {
                if (checked) onChange(option.id);
              }}
            />
          ))}
          {!options.length && <EmptyState title={strings.operations.noLayouts} />}
        </Stack>
        <Panel title={strings.operations.layoutPreview}>
          <Stack>
            <Field label={strings.operations.previewPage}>
              <Select value={page} onChange={(event) => onPageChange(event.target.value)}>
                {pages.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>
            <SegmentedControl
              label={strings.operations.previewViewport}
              options={[
                { value: "desktop", label: strings.operations.desktop },
                { value: "mobile", label: strings.operations.mobile },
              ]}
              value={mode}
              disabled={disabled}
              onValueChange={(value) => {
                if (value === "desktop" || value === "mobile") onModeChange(value);
              }}
            />
            <div className={mode === "mobile" ? "mx-auto w-full max-w-64 min-w-0" : "w-full min-w-0"}>
              {preview ?? (
                <Typography as="p" tone="muted">
                  {strings.operations.previewUnavailable}
                </Typography>
              )}
            </div>
          </Stack>
        </Panel>
      </div>
    </fieldset>
  );
}

const consentLabels: Record<RecipientConsentItem["state"], { tone: StatusTone }> = {
  recorded: { tone: "success" },
  suppressed: { tone: "attention" },
  unknown: { tone: "neutral" },
  withdrawn: { tone: "neutral" },
};

export function RecipientConsentCollection({
  controls,
  items,
  onReviewRemoval,
  onReviewWithdrawal,
  pagination,
  loading,
  error,
  onRetry,
  disabled = false,
}: RecipientConsentCollectionContentProps & { controls: OperationalRecordsControls }) {
  const {
    useScopedBrentwood,
    scopedStrings,
    Stack,
    Typography,
    QueryState,
    pageQueryProps,
    EmptyState,
    RecordList,
    RecordRow,
    StatusBadge,
    RecordCommand,
  } = controls;
  const { strings } = useScopedBrentwood(scopedStrings);
  return (
    <section aria-label={strings.operations.recipientConsent} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {strings.operations.recipientConsent}
        </Typography>
        <QueryState
          {...pageQueryProps(loading, error, loading, "list", onRetry, !items.length && !pagination)}
          empty={<EmptyState title={strings.operations.noRecipients} />}
        >
          <RecordList empty={strings.operations.noRecipients}>
            {items.map((item) => (
              <RecordRow
                key={item.id}
                title={item.label}
                headingLevel="h3"
                detail={[item.sourceLabel, item.dateLabel].filter(Boolean).join(" · ")}
                status={
                  <StatusBadge tone={consentLabels[item.state].tone}>{strings.status.consent[item.state]}</StatusBadge>
                }
                actions={
                  <>
                    {item.removeAllowed && onReviewRemoval && (
                      <RecordCommand
                        label={strings.operations.reviewRemoval}
                        disabled={disabled}
                        name={strings.operations.reviewRemovalOf(item.label)}
                        onClick={() => onReviewRemoval(item.id)}
                      />
                    )}
                    {item.withdrawAllowed && onReviewWithdrawal && (
                      <RecordCommand
                        label={strings.operations.reviewWithdrawal}
                        disabled={disabled}
                        name={strings.operations.reviewWithdrawalFor(item.label)}
                        onClick={() => onReviewWithdrawal(item.id)}
                      />
                    )}
                  </>
                }
              >
                {item.detail && <Typography as="p">{item.detail}</Typography>}
              </RecordRow>
            ))}
          </RecordList>
          {pagination}
        </QueryState>
      </Stack>
    </section>
  );
}
