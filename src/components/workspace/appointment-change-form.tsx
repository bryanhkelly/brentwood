import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { UnsavedChangesNotice } from "../ui/unsaved-changes";
import { ActionFooter } from "./action-footer";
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
  columns = 2,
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
  columns?: 1 | 2;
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
        <Grid columns={columns}>
          <Field label="Title" required error={errors.title}>
            <Input
              required
              disabled={saving}
              value={draft.title}
              onChange={(e) => onDraftChange({ ...draft, title: e.target.value })}
            />
          </Field>
          <Field label="Starts" required error={errors.start}>
            <Input
              type="datetime-local"
              required
              disabled={saving}
              value={draft.start}
              onChange={(e) => onDraftChange({ ...draft, start: e.target.value })}
            />
          </Field>
          <Field label="Ends" required error={errors.end}>
            <Input
              type="datetime-local"
              required
              disabled={saving}
              value={draft.end}
              onChange={(e) => onDraftChange({ ...draft, end: e.target.value })}
            />
          </Field>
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
        </Grid>
        {dirty && !saving && <UnsavedChangesNotice />}
        <PageCommandNotice state={command} />
        <ActionFooter layout="form">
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
