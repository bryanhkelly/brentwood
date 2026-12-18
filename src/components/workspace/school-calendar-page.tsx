import { useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { UnsavedChangesNotice } from "../ui/unsaved-changes";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { Panel, StatusBadge } from "./workspace-panel";

/** An academic year, term or grading period. Labels are formatted by the caller. */
export type SchoolCalendarPeriod = {
  id: string;
  name: string;
  /** Academic year, Term, Grading period. */
  kindLabel: string;
  dateLabel: string;
};

/** Days with no classes. */
export type SchoolCalendarClosure = {
  id: string;
  name: string;
  /** Reason label (Holiday, Staff day...). */
  kindLabel: string;
  dateLabel: string;
  withdrawn: boolean;
  /** Class sessions this closure cancelled. */
  cancelledSessions?: number;
};

export type SchoolClosureKind = "holiday" | "weather" | "staff_day" | "other";

export type SchoolClosureDraft = { name: string; kind: SchoolClosureKind; startsOn: string; endsOn: string };
export type AcademicYearDraft = { name: string; startsOn: string; endsOn: string };
export type AcademicTermDraft = { yearId: string; name: string; startsOn: string; endsOn: string };

/** One create form's caller-owned state. */
export type SchoolCalendarForm<TDraft> = {
  draft: TDraft;
  onDraftChange: (draft: TDraft) => void;
  errors?: Partial<Record<keyof TDraft, string>>;
  dirty?: boolean;
  command: PageCommandState;
  onSubmit: () => void;
};

export type SchoolCalendarPageProps = {
  frameId?: string;
  /** False until the person chooses an operation. */
  hasOperation: boolean;
  onRefresh: () => void;
  calendar: QueryViewState;
  onRetry?: () => void;
  periods: readonly SchoolCalendarPeriod[];
  closures: readonly SchoolCalendarClosure[];
  /** People who manage the catalog add years, terms and closures, and withdraw closures. */
  canManage: boolean;
  /** The viewer's time zone name, used for closure dates. */
  timezone: string;
  /** Academic years a term can belong to. The Add a term form appears only when there is one. */
  years: readonly { id: string; name: string }[];
  closureForm: SchoolCalendarForm<SchoolClosureDraft>;
  yearForm: SchoolCalendarForm<AcademicYearDraft>;
  termForm: SchoolCalendarForm<AcademicTermDraft>;
  withdrawal: PageCommandState;
  /** Called after the person confirms. */
  onWithdraw: (closureId: string) => void;
};

const closureKinds: readonly { value: SchoolClosureKind; label: string }[] = [
  { value: "holiday", label: "Holiday" },
  { value: "weather", label: "Weather or emergency" },
  { value: "staff_day", label: "Staff day" },
  { value: "other", label: "Other" },
];

function CreateForm({
  form,
  submitLabel,
  children,
}: {
  form: Pick<SchoolCalendarForm<unknown>, "dirty" | "command" | "onSubmit">;
  submitLabel: string;
  children: ReactNode;
}) {
  const saving = form.command.kind === "pending";
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!saving) form.onSubmit();
      }}
    >
      <Stack>
        <Grid columns={2}>{children}</Grid>
        {form.dirty && !saving && <UnsavedChangesNotice />}
        <PageCommandNotice state={form.command} />
        <ActionFooter layout="form">
          <Button type="submit" disabled={saving} loading={saving}>
            {saving ? "Saving..." : submitLabel}
          </Button>
        </ActionFooter>
      </Stack>
    </form>
  );
}

function DateFields<TDraft extends { startsOn: string; endsOn: string }>({
  form,
}: {
  form: SchoolCalendarForm<TDraft>;
}) {
  const saving = form.command.kind === "pending";
  return (
    <>
      <Field label="First day" required error={form.errors?.startsOn}>
        <Input
          type="date"
          required
          disabled={saving}
          value={form.draft.startsOn}
          onChange={(e) => form.onDraftChange({ ...form.draft, startsOn: e.target.value })}
        />
      </Field>
      <Field label="Last day" required error={form.errors?.endsOn}>
        <Input
          type="date"
          required
          disabled={saving}
          value={form.draft.endsOn}
          onChange={(e) => form.onDraftChange({ ...form.draft, endsOn: e.target.value })}
        />
      </Field>
    </>
  );
}

function NameField<TDraft extends { name: string }>({ form }: { form: SchoolCalendarForm<TDraft> }) {
  return (
    <Field label="Name" required error={form.errors?.name}>
      <Input
        required
        disabled={form.command.kind === "pending"}
        value={form.draft.name}
        onChange={(e) => form.onDraftChange({ ...form.draft, name: e.target.value })}
      />
    </Field>
  );
}

/** An operation's academic years, terms, grading periods and days with no classes. */
export function SchoolCalendarPage({
  frameId,
  hasOperation,
  onRefresh,
  calendar,
  onRetry,
  periods,
  closures,
  canManage,
  timezone,
  years,
  closureForm,
  yearForm,
  termForm,
  withdrawal,
  onWithdraw,
}: SchoolCalendarPageProps) {
  const [withdrawing, setWithdrawing] = useState<string>();
  const [observed, setObserved] = useState(withdrawal.kind);
  if (observed !== withdrawal.kind) {
    setObserved(withdrawal.kind);
    if (withdrawal.kind === "accepted") setWithdrawing(undefined);
  }
  return (
    <PageFrame id={frameId} width="reading">
      <PageHeader
        title="School calendar"
        subtitle="Academic years, terms, grading periods and days with no classes for this operation."
        actions={
          <Button type="button" variant="secondary" onClick={onRefresh}>
            Refresh
          </Button>
        }
      />
      {!hasOperation ? (
        <Notice tone="info">Choose an operation to see its calendar.</Notice>
      ) : (
        <QueryState state={calendar} onRetry={onRetry}>
          <Stack>
            <PageSection title="Years and terms">
              {periods.length ? (
                <RecordList label="Years and terms" presentation="plain">
                  {periods.map((item) => (
                    <RecordRow
                      key={item.id}
                      title={item.name}
                      status={<StatusBadge>{item.kindLabel}</StatusBadge>}
                      detail={item.dateLabel}
                    />
                  ))}
                </RecordList>
              ) : (
                <EmptyState title="No academic years or terms" description="Add an academic year, then its terms." />
              )}
            </PageSection>
            <PageSection title="Days with no classes">
              {closures.length ? (
                <RecordList label="Days with no classes" presentation="plain">
                  {closures.map((item) => (
                    <RecordRow
                      key={item.id}
                      title={item.name}
                      status={<StatusBadge>{item.withdrawn ? "Withdrawn" : item.kindLabel}</StatusBadge>}
                      detail={
                        item.dateLabel +
                        (item.cancelledSessions ? ` · ${item.cancelledSessions} class sessions cancelled` : "")
                      }
                      actions={
                        canManage && !item.withdrawn ? (
                          <Button type="button" variant="outline" onClick={() => setWithdrawing(item.id)}>
                            Withdraw
                          </Button>
                        ) : undefined
                      }
                    />
                  ))}
                </RecordList>
              ) : (
                <EmptyState title="No days without classes" />
              )}
            </PageSection>
          </Stack>
        </QueryState>
      )}
      {hasOperation && canManage && (
        <>
          <Panel
            title="Add days with no classes"
            description={`Class sessions that start on these days and have not begun are cancelled, and learners and guardians are notified. Dates use your time zone, ${timezone}.`}
          >
            <CreateForm form={closureForm} submitLabel="Add days">
              <NameField form={closureForm} />
              <Field label="Reason" error={closureForm.errors?.kind}>
                <Select
                  disabled={closureForm.command.kind === "pending"}
                  value={closureForm.draft.kind}
                  onChange={(e) => {
                    const match = closureKinds.find((kind) => kind.value === e.target.value);
                    if (match) closureForm.onDraftChange({ ...closureForm.draft, kind: match.value });
                  }}
                >
                  {closureKinds.map((kind) => (
                    <option key={kind.value} value={kind.value}>
                      {kind.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <DateFields form={closureForm} />
            </CreateForm>
          </Panel>
          <Panel title="Add an academic year">
            <CreateForm form={yearForm} submitLabel="Add year">
              <NameField form={yearForm} />
              <DateFields form={yearForm} />
            </CreateForm>
          </Panel>
          {years.length > 0 && (
            <Panel title="Add a term">
              <CreateForm form={termForm} submitLabel="Add term">
                <Field label="Academic year" required error={termForm.errors?.yearId}>
                  <Select
                    required
                    disabled={termForm.command.kind === "pending"}
                    value={termForm.draft.yearId}
                    onChange={(e) => termForm.onDraftChange({ ...termForm.draft, yearId: e.target.value })}
                  >
                    <option value="">Select an option</option>
                    {years.map((year) => (
                      <option key={year.id} value={year.id}>
                        {year.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <NameField form={termForm} />
                <DateFields form={termForm} />
              </CreateForm>
            </Panel>
          )}
        </>
      )}
      <ActionDialog
        open={withdrawing !== undefined}
        title="Withdraw these days?"
        description="The days come off everyone's calendar. Class sessions already cancelled stay cancelled; reschedule them from each class."
        confirmLabel="Withdraw"
        destructive
        pending={withdrawal.kind === "pending"}
        onConfirm={() => {
          if (withdrawing) onWithdraw(withdrawing);
        }}
        onClose={() => setWithdrawing(undefined)}
      >
        {withdrawal.kind === "failed" && <Notice tone="danger">{withdrawal.detail}</Notice>}
      </ActionDialog>
    </PageFrame>
  );
}
