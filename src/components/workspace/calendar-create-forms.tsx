import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ActionFooter } from "./action-footer";
import { AppointmentTimeFields } from "./appointment-time-fields";
import { CommerceOptionSelect } from "./commerce-page-form";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import type { NewPersonalAppointmentDraft } from "./personal-calendar-new-page";

/** A planned organization event. Times are `datetime-local` values in the viewer's time zone; numbers stay as typed. */
export type OrganizationEventDraft = {
  title: string;
  purpose: string;
  visibility: string;
  description: string;
  start: string;
  end: string;
  /** Empty when the person picks the placeholder option. */
  repeat: "" | "none" | "daily" | "weekly" | "monthly";
  interval: string;
  count: string;
};

export type SchoolClosureKind = "holiday" | "weather" | "staff_day" | "other";
export type SchoolClosureDraft = { name: string; kind: SchoolClosureKind; startsOn: string; endsOn: string };
export type AcademicYearDraft = { name: string; startsOn: string; endsOn: string };
export type AcademicTermDraft = { yearId: string; name: string; startsOn: string; endsOn: string };

/** One create form's caller-owned state. */
export type CalendarForm<TDraft> = {
  draft: TDraft;
  onDraftChange: (draft: TDraft) => void;
  errors?: Partial<Record<keyof TDraft, string>>;
  /** Unsent or failed edits the person would lose by closing the form. */
  dirty?: boolean;
  command: PageCommandState;
  onSubmit: () => void;
};

/**
 * The create form "Create event" opened in the calendar, chosen by the caller from the person's create
 * options: the person's own appointment, or one of the kinds an organization manages.
 */
export type CalendarCreateForm =
  | {
      kind: "appointment";
      /** The viewer's time zone name, used for the form's local times. */
      timezone: string;
      /** The invitee search and chosen invitees, owned by the application. */
      invitees?: ReactNode;
      /** Optionally relates the appointment to an organization, program or class; owned by the application. */
      related?: ReactNode;
      form: CalendarForm<NewPersonalAppointmentDraft>;
    }
  | {
      kind: "organization-event";
      /** The viewer's time zone name, used for the form's local times. */
      timezone: string;
      purposeOptions: readonly { value: string; label: string }[];
      visibilityOptions: readonly { value: string; label: string }[];
      /** Who hosts the online meeting: a person search owned by the application. */
      meetingHost?: ReactNode;
      form: CalendarForm<OrganizationEventDraft>;
    }
  | {
      kind: "closure";
      /** The viewer's time zone name, used for closure dates. */
      timezone: string;
      form: CalendarForm<SchoolClosureDraft>;
    }
  | { kind: "academic-year"; form: CalendarForm<AcademicYearDraft> }
  | {
      kind: "academic-term";
      /** Academic years a term can belong to. */
      years: readonly { id: string; name: string }[];
      form: CalendarForm<AcademicTermDraft>;
    };

export const calendarCreateTitles: Record<CalendarCreateForm["kind"], string> = {
  appointment: "New appointment",
  "organization-event": "Plan an event",
  closure: "Add days with no classes",
  "academic-year": "Add an academic year",
  "academic-term": "Add a term",
};

const repeatChoices = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
] as const;

const closureKinds: readonly { value: SchoolClosureKind; label: string }[] = [
  { value: "holiday", label: "Holiday" },
  { value: "weather", label: "Weather or emergency" },
  { value: "staff_day", label: "Staff day" },
  { value: "other", label: "Other" },
];

const descriptions: Partial<Record<CalendarCreateForm["kind"], (timezone: string) => string>> = {
  appointment: () => "A personal appointment on your calendar.",
  "organization-event": () =>
    "The event starts as a draft and stays off other people's calendars until you publish it.",
  closure: (timezone) =>
    `Class sessions that start on these days and have not begun are cancelled, and learners and guardians are notified. Dates use your time zone, ${timezone}.`,
};

/** The description shown under the create drawer's title. */
export function calendarCreateDescription(create: CalendarCreateForm) {
  return "timezone" in create ? descriptions[create.kind]?.(create.timezone) : undefined;
}

function FormShell({
  form,
  submitLabel,
  onCancel,
  children,
}: {
  form: Pick<CalendarForm<unknown>, "dirty" | "command" | "onSubmit">;
  submitLabel: string;
  onCancel?: () => void;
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
        {children}
        <PageCommandNotice state={form.command} />
        <ActionFooter layout="form" sticky>
          {form.dirty && !saving && (
            <Typography variant="caption" tone="muted">
              This draft is unsaved.
            </Typography>
          )}
          <Button type="submit" disabled={saving} loading={saving}>
            {saving ? "Saving..." : submitLabel}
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

function NameField<TDraft extends { name: string }>({ form }: { form: CalendarForm<TDraft> }) {
  return (
    <Field label="Name" required error={form.errors?.name}>
      <Input
        required
        disabled={form.command.kind === "pending"}
        value={form.draft.name}
        onChange={(event) => form.onDraftChange({ ...form.draft, name: event.target.value })}
      />
    </Field>
  );
}

function DateFields<TDraft extends { startsOn: string; endsOn: string }>({ form }: { form: CalendarForm<TDraft> }) {
  const saving = form.command.kind === "pending";
  return (
    <>
      <Field label="First day" required error={form.errors?.startsOn}>
        <Input
          type="date"
          required
          disabled={saving}
          value={form.draft.startsOn}
          onChange={(event) => form.onDraftChange({ ...form.draft, startsOn: event.target.value })}
        />
      </Field>
      <Field label="Last day" required error={form.errors?.endsOn}>
        <Input
          type="date"
          required
          disabled={saving}
          value={form.draft.endsOn}
          onChange={(event) => form.onDraftChange({ ...form.draft, endsOn: event.target.value })}
        />
      </Field>
    </>
  );
}

function OrganizationEventFields({
  create,
  onCancel,
}: {
  create: Extract<CalendarCreateForm, { kind: "organization-event" }>;
  onCancel?: () => void;
}) {
  const { form } = create;
  const { draft, errors = {} } = form;
  const pending = form.command.kind === "pending";
  const set = <K extends keyof OrganizationEventDraft>(name: K, value: OrganizationEventDraft[K]) =>
    form.onDraftChange({ ...draft, [name]: value });
  const repeats = draft.repeat === "daily" || draft.repeat === "weekly" || draft.repeat === "monthly";
  return (
    <FormShell form={form} submitLabel="Create draft" onCancel={onCancel}>
      <Field label="Title" required error={errors.title}>
        <Input value={draft.title} required disabled={pending} onChange={(event) => set("title", event.target.value)} />
      </Field>
      <Field label="Kind" required error={errors.purpose}>
        <CommerceOptionSelect
          value={draft.purpose}
          required
          disabled={pending}
          options={create.purposeOptions}
          onValueChange={(value) => set("purpose", value)}
        />
      </Field>
      <Field label="Who can see it" required error={errors.visibility}>
        <CommerceOptionSelect
          value={draft.visibility}
          required
          disabled={pending}
          options={create.visibilityOptions}
          onValueChange={(value) => set("visibility", value)}
        />
      </Field>
      {create.meetingHost}
      <Field label="Description" error={errors.description}>
        <Textarea
          value={draft.description}
          disabled={pending}
          onChange={(event) => set("description", event.target.value)}
        />
      </Field>
      <AppointmentTimeFields
        start={draft.start}
        end={draft.end}
        timezone={create.timezone}
        disabled={pending}
        startError={errors.start}
        endError={errors.end}
        onChange={(next) => form.onDraftChange({ ...draft, ...next })}
      />
      <Field label="Repeats" error={errors.repeat}>
        <CommerceOptionSelect
          value={draft.repeat}
          disabled={pending}
          options={repeatChoices}
          onValueChange={(value) => {
            const match = repeatChoices.find((choice) => choice.value === value);
            set("repeat", match ? match.value : "");
          }}
        />
      </Field>
      {repeats && (
        <>
          <Field
            label="Every"
            description="Days, weeks or months between events, from 1 to 12."
            error={errors.interval}
          >
            <Input
              type="number"
              value={draft.interval}
              disabled={pending}
              onChange={(event) => set("interval", event.target.value)}
            />
          </Field>
          <Field
            label="Number of events"
            description="Each event is a separate draft you publish, change or cancel, up to 52 within two years."
            error={errors.count}
          >
            <Input
              type="number"
              value={draft.count}
              disabled={pending}
              onChange={(event) => set("count", event.target.value)}
            />
          </Field>
        </>
      )}
    </FormShell>
  );
}

function AppointmentFields({
  create,
  onCancel,
}: {
  create: Extract<CalendarCreateForm, { kind: "appointment" }>;
  onCancel?: () => void;
}) {
  const { form } = create;
  const { draft, errors = {} } = form;
  const pending = form.command.kind === "pending";
  const set = <K extends keyof NewPersonalAppointmentDraft>(name: K, value: NewPersonalAppointmentDraft[K]) =>
    form.onDraftChange({ ...draft, [name]: value });
  return (
    <FormShell form={form} submitLabel="Add appointment" onCancel={onCancel}>
      <Field label="Title" required error={errors.title}>
        <Input value={draft.title} required disabled={pending} onChange={(event) => set("title", event.target.value)} />
      </Field>
      <AppointmentTimeFields
        start={draft.start}
        end={draft.end}
        timezone={create.timezone}
        disabled={pending}
        startError={errors.start}
        endError={errors.end}
        onChange={(next) => form.onDraftChange({ ...draft, ...next })}
      />
      <Field label="Repeats" error={errors.repeat}>
        <Select
          disabled={pending}
          value={draft.repeat}
          onChange={(event) => {
            const match = repeatChoices.find((choice) => choice.value === event.target.value);
            if (match) set("repeat", match.value);
          }}
        >
          {repeatChoices.map((choice) => (
            <option key={choice.value} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </Select>
      </Field>
      {draft.repeat !== "none" && (
        <>
          <Field
            label="Every"
            description="Days, weeks or months between appointments, from 1 to 12."
            error={errors.interval}
          >
            <Input
              type="number"
              value={draft.interval}
              disabled={pending}
              onChange={(event) => set("interval", event.target.value)}
            />
          </Field>
          <Field
            label="Number of appointments"
            description="Each appointment is a separate dated entry, up to 52 within two years."
            error={errors.count}
          >
            <Input
              type="number"
              value={draft.count}
              disabled={pending}
              onChange={(event) => set("count", event.target.value)}
            />
          </Field>
        </>
      )}
      {create.invitees}
      {create.related}
    </FormShell>
  );
}

/** The fields of the create form the caller opened. */
export function CalendarCreateFields({ create, onCancel }: { create: CalendarCreateForm; onCancel?: () => void }) {
  switch (create.kind) {
    case "appointment":
      return <AppointmentFields create={create} onCancel={onCancel} />;
    case "organization-event":
      return <OrganizationEventFields create={create} onCancel={onCancel} />;
    case "closure": {
      const { form } = create;
      return (
        <FormShell form={form} submitLabel="Add days" onCancel={onCancel}>
          <NameField form={form} />
          <Field label="Reason" error={form.errors?.kind}>
            <Select
              disabled={form.command.kind === "pending"}
              value={form.draft.kind}
              onChange={(event) => {
                const match = closureKinds.find((kind) => kind.value === event.target.value);
                if (match) form.onDraftChange({ ...form.draft, kind: match.value });
              }}
            >
              {closureKinds.map((kind) => (
                <option key={kind.value} value={kind.value}>
                  {kind.label}
                </option>
              ))}
            </Select>
          </Field>
          <DateFields form={form} />
        </FormShell>
      );
    }
    case "academic-year":
      return (
        <FormShell form={create.form} submitLabel="Add year" onCancel={onCancel}>
          <NameField form={create.form} />
          <DateFields form={create.form} />
        </FormShell>
      );
    case "academic-term": {
      const { form } = create;
      return (
        <FormShell form={form} submitLabel="Add term" onCancel={onCancel}>
          <Field label="Academic year" required error={form.errors?.yearId}>
            <Select
              required
              disabled={form.command.kind === "pending"}
              value={form.draft.yearId}
              onChange={(event) => form.onDraftChange({ ...form.draft, yearId: event.target.value })}
            >
              <option value="">Select an option</option>
              {create.years.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.name}
                </option>
              ))}
            </Select>
          </Field>
          <NameField form={form} />
          <DateFields form={form} />
        </FormShell>
      );
    }
  }
}
