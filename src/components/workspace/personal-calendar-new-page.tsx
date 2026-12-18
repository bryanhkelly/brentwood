import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { UnsavedChangesNotice } from "../ui/unsaved-changes";
import { ActionFooter } from "./action-footer";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";

export type NewPersonalAppointmentDraft = {
  title: string;
  /** Local date-time input values. */
  start: string;
  end: string;
  repeat: "none" | "daily" | "weekly" | "monthly";
  /** Whole-number text inputs; the caller validates and converts them. */
  interval: string;
  count: string;
};

export type PersonalCalendarNewPageProps = {
  frameId?: string;
  calendarHref: string;
  /** The viewer's time zone name, used for every time on the form. */
  timezone: string;
  /** False when the person is acting in another account's context. */
  personalContext: boolean;
  /** False until the person chooses the organization operation the appointment belongs to. */
  hasOperation: boolean;
  /** The invitee search and chosen invitees, owned by the application. */
  invitees?: ReactNode;
  draft: NewPersonalAppointmentDraft;
  onDraftChange: (draft: NewPersonalAppointmentDraft) => void;
  draftErrors?: Partial<Record<keyof NewPersonalAppointmentDraft, string>>;
  /** The form has unsaved edits. */
  dirty?: boolean;
  add: PageCommandState;
  onAdd: () => void;
};

const repeatChoices = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
] as const;

/** Add a personal appointment, optionally repeating and with invitees. */
export function PersonalCalendarNewPage({
  frameId,
  calendarHref,
  timezone,
  personalContext,
  hasOperation,
  invitees,
  draft,
  onDraftChange,
  draftErrors = {},
  dirty = false,
  add,
  onAdd,
}: PersonalCalendarNewPageProps) {
  const saving = add.kind === "pending";
  return (
    <PageFrame id={frameId} width="reading">
      <PageHeader
        title="New appointment"
        subtitle={`A personal appointment on My Calendar. Times use your time zone, ${timezone}.`}
        actions={
          <Button asChild variant="outline">
            <a href={calendarHref}>Back to My Calendar</a>
          </Button>
        }
      />
      {!personalContext ? (
        <Notice tone="info">Switch to your own account context to add an appointment.</Notice>
      ) : !hasOperation ? (
        <Notice tone="info">
          Choose an organization operation first. Appointments belong to the operation you are working in.
        </Notice>
      ) : (
        <Stack>
          {invitees}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!saving) onAdd();
            }}
          >
            <Stack>
              <Grid columns={2}>
                <Field label="Title" required error={draftErrors.title}>
                  <Input
                    required
                    disabled={saving}
                    value={draft.title}
                    onChange={(e) => onDraftChange({ ...draft, title: e.target.value })}
                  />
                </Field>
                <Field label="Start (local time)" required error={draftErrors.start}>
                  <Input
                    type="datetime-local"
                    required
                    disabled={saving}
                    value={draft.start}
                    onChange={(e) => onDraftChange({ ...draft, start: e.target.value })}
                  />
                </Field>
                <Field label="End (local time)" required error={draftErrors.end}>
                  <Input
                    type="datetime-local"
                    required
                    disabled={saving}
                    value={draft.end}
                    onChange={(e) => onDraftChange({ ...draft, end: e.target.value })}
                  />
                </Field>
                <Field label="Repeats" error={draftErrors.repeat}>
                  <Select
                    disabled={saving}
                    value={draft.repeat}
                    onChange={(e) => {
                      const match = repeatChoices.find((choice) => choice.value === e.target.value);
                      if (match) onDraftChange({ ...draft, repeat: match.value });
                    }}
                  >
                    {repeatChoices.map((choice) => (
                      <option key={choice.value} value={choice.value}>
                        {choice.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field
                  label="Every"
                  description="Days, weeks or months between appointments, from 1 to 12."
                  error={draftErrors.interval}
                >
                  <Input
                    type="number"
                    disabled={saving}
                    value={draft.interval}
                    onChange={(e) => onDraftChange({ ...draft, interval: e.target.value })}
                  />
                </Field>
                <Field
                  label="Number of appointments"
                  description="Each appointment is a separate dated entry, up to 52 within two years."
                  error={draftErrors.count}
                >
                  <Input
                    type="number"
                    disabled={saving}
                    value={draft.count}
                    onChange={(e) => onDraftChange({ ...draft, count: e.target.value })}
                  />
                </Field>
              </Grid>
              {dirty && !saving && <UnsavedChangesNotice />}
              <PageCommandNotice state={add} />
              <ActionFooter layout="form">
                <Button type="submit" disabled={saving} loading={saving}>
                  {saving ? "Saving..." : "Add appointment"}
                </Button>
              </ActionFooter>
            </Stack>
          </form>
        </Stack>
      )}
    </PageFrame>
  );
}
