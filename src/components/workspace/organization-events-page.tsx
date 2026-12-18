import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { CommerceOptionSelect, CommercePageForm } from "./commerce-page-form";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import type { PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { AgendaList, type ScheduleEntry } from "./schedule-week";
import { Panel } from "./workspace-panel";

const repeatChoices = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
] as const;

/** A planned event. Times are `datetime-local` values in the viewer's time zone; numbers stay as typed. */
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

export type OrganizationEventsPageProps = {
  frameId?: string;
  /** False until the person chooses an operation; events belong to one operation. */
  hasOperation: boolean;
  events: QueryViewState;
  /**
   * Agenda rows in each event's own time zone, sorted by start. The agenda shows each row's date, formatted
   * in the provider locale or taken from `dateLabel`; `timeLabel` carries only the time.
   */
  entries: readonly ScheduleEntry[];
  onRetry?: () => void;
  onEntryOpen?: (entry: ScheduleEntry) => void;
  /** The viewer's time zone name, used for the form's local times. */
  timeZone: string;
  purposeOptions: readonly { value: string; label: string }[];
  visibilityOptions: readonly { value: string; label: string }[];
  draft: OrganizationEventDraft;
  onDraftChange: (draft: OrganizationEventDraft) => void;
  /** Unsent or failed edits the person would lose by leaving. */
  dirty?: boolean;
  errors?: Partial<Record<keyof OrganizationEventDraft, string>>;
  create: PageCommandState;
  onCreate: () => void;
  /** Optional header actions, such as a link to a fuller event directory. */
  actions?: ReactNode;
};

/** An operation's community, organization and recruitment events, with a form to plan a draft. */
export function OrganizationEventsPage({
  frameId,
  hasOperation,
  events,
  entries,
  onRetry,
  onEntryOpen,
  timeZone,
  purposeOptions,
  visibilityOptions,
  draft,
  onDraftChange,
  dirty,
  errors = {},
  create,
  onCreate,
  actions,
}: OrganizationEventsPageProps) {
  const pending = create.kind === "pending";
  const set = <K extends keyof OrganizationEventDraft>(name: K, value: OrganizationEventDraft[K]) =>
    onDraftChange({ ...draft, [name]: value });
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Events"
        subtitle="Community, organization and recruitment events for this operation. Drafts stay off every calendar until you publish them."
        actions={actions}
      />
      {!hasOperation ? (
        <Notice tone="info">Choose an operation to see and plan its events.</Notice>
      ) : (
        <Stack>
          <QueryState
            state={events.kind === "ready" ? { ...events, isEmpty: entries.length === 0 } : events}
            onRetry={onRetry}
            empty={
              <EmptyState
                title="No events yet"
                description="Plan your first community, organization or recruitment event. It stays a draft until you publish it."
                kind="first-use"
                actions={
                  <Button asChild variant="default">
                    <a href="#plan-event">Plan an event</a>
                  </Button>
                }
              />
            }
          >
            <section aria-labelledby="organization-events-agenda" className="min-w-0">
              {/* The agenda's rows are third-level headings; this keeps the outline in order without a visible title. */}
              <h2 id="organization-events-agenda" className="sr-only">
                Scheduled events
              </h2>
              <AgendaList entries={entries} showDate onEntryOpen={onEntryOpen} />
            </section>
          </QueryState>
          <Panel
            id="plan-event"
            title="Plan an event"
            description={`The event starts as a draft. Times use your time zone, ${timeZone}.`}
          >
            <CommercePageForm submitLabel="Create draft" command={create} dirty={dirty} onSubmit={onCreate}>
              <Field label="Title" required error={errors.title}>
                <Input
                  value={draft.title}
                  required
                  disabled={pending}
                  onChange={(event) => set("title", event.target.value)}
                />
              </Field>
              <Field label="Kind" required error={errors.purpose}>
                <CommerceOptionSelect
                  value={draft.purpose}
                  required
                  disabled={pending}
                  options={purposeOptions}
                  onValueChange={(value) => set("purpose", value)}
                />
              </Field>
              <Field label="Who can see it" required error={errors.visibility}>
                <CommerceOptionSelect
                  value={draft.visibility}
                  required
                  disabled={pending}
                  options={visibilityOptions}
                  onValueChange={(value) => set("visibility", value)}
                />
              </Field>
              <Field label="Description" error={errors.description}>
                <Textarea
                  value={draft.description}
                  disabled={pending}
                  onChange={(event) => set("description", event.target.value)}
                />
              </Field>
              <Field label="Start (local time)" required error={errors.start}>
                <Input
                  type="datetime-local"
                  value={draft.start}
                  required
                  disabled={pending}
                  onChange={(event) => set("start", event.target.value)}
                />
              </Field>
              <Field label="End (local time)" required error={errors.end}>
                <Input
                  type="datetime-local"
                  value={draft.end}
                  required
                  disabled={pending}
                  onChange={(event) => set("end", event.target.value)}
                />
              </Field>
              <Field label="Repeats" error={errors.repeat}>
                <CommerceOptionSelect
                  value={draft.repeat}
                  disabled={pending}
                  options={repeatChoices}
                  onValueChange={(value) => set("repeat", value as OrganizationEventDraft["repeat"])}
                />
              </Field>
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
            </CommercePageForm>
          </Panel>
        </Stack>
      )}
    </PageFrame>
  );
}
