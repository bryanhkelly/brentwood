import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { ActionFooter } from "./action-footer";
import { AppointmentTimeFields } from "./appointment-time-fields";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import type { PersonalAppointmentDraft } from "./personal-calendar-event-page";

/**
 * The change form for one personal appointment. The appointment page and the calendar's event panel
 * share it so an appointment is edited the same way wherever it is opened. Internal: not a public export.
 */
export function AppointmentChangeForm({
  draft,
  onDraftChange,
  errors = {},
  dirty = false,
  command,
  onSubmit,
  onCancel,
  followingCount = 0,
  timezone,
  invitees,
}: {
  draft: PersonalAppointmentDraft;
  onDraftChange: (draft: PersonalAppointmentDraft) => void;
  errors?: Partial<Record<keyof PersonalAppointmentDraft, string>>;
  dirty?: boolean;
  command: PageCommandState;
  onSubmit: () => void;
  /** Closes the form without saving. */
  onCancel?: () => void;
  /** Scheduled appointments from this one onward in its series; more than one offers "This and following". */
  followingCount?: number;
  /** Kept for callers that still pass a column count. The form is one column. */
  columns?: 1 | 2;
  timezone: string;
  /** Invitees the organizer can add or remove, owned by the application. */
  invitees?: ReactNode;
}) {
  const saving = command.kind === "pending";
  const series = followingCount > 1;
  return (
    <form
      onSubmit={(formEvent) => {
        formEvent.preventDefault();
        if (!saving) onSubmit();
      }}
    >
      <Stack>
        <Field label="Title" required error={errors.title}>
          <Input
            required
            disabled={saving}
            value={draft.title}
            onChange={(e) => onDraftChange({ ...draft, title: e.target.value })}
          />
        </Field>
        <AppointmentTimeFields
          start={draft.start}
          end={draft.end}
          timezone={timezone}
          disabled={saving}
          startError={errors.start}
          endError={errors.end}
          onChange={(next) => onDraftChange({ ...draft, ...next })}
        />
        {series && (
          <Field
            label="Apply to"
            description="Later appointments keep their place in the pattern at the new time."
            error={errors.scope}
          >
            <Select
              disabled={saving}
              value={draft.scope}
              onChange={(e) =>
                onDraftChange({
                  ...draft,
                  scope: e.target.value === "following" ? "following" : "this",
                })
              }
            >
              <option value="this">This appointment</option>
              <option value="following">This and following ({followingCount})</option>
            </Select>
          </Field>
        )}
        {invitees}
        <PageCommandNotice state={command} />
        <ActionFooter layout="form" sticky>
          {dirty && !saving && (
            <Typography variant="caption" tone="muted">
              This draft is unsaved.
            </Typography>
          )}
          <Button type="submit" disabled={saving} loading={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>
              Cancel
            </Button>
          )}
        </ActionFooter>
      </Stack>
    </form>
  );
}
