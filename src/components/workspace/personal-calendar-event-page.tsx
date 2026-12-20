import { useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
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
import { RecordFacts } from "./record-layout";
import { RecordList, RecordRow } from "./record-list";
import { Panel, StatusBadge } from "./workspace-panel";

export type PersonalAppointmentResponse = "accepted" | "tentative" | "declined";

export type PersonalAppointmentParticipant = {
  id: string;
  name: string;
  role: "organizer" | "invitee";
  /** Response, already labelled by the caller (Accepted, Invited...). */
  responseLabel: string;
  /** ISO instant of the response, when there was one. */
  respondedAt?: string;
  respondedLabel?: string;
};

/** One personal appointment, with times already formatted in its time zone. */
export type PersonalAppointment = {
  title: string;
  statusLabel: string;
  /** The organization it involves, when there is one. An appointment belongs to the person. */
  organizationName?: string;
  organizationHref?: string;
  /** The program or class it is related to, when there is one. */
  related?: { kindLabel: string; label: string; href?: string };
  startsAt: string;
  startsLabel: string;
  endsAt: string;
  endsLabel: string;
  timezone: string;
  /** Repeat pattern, when the appointment belongs to a series. */
  repeatsLabel?: string;
  /** The viewer's response, or undefined when it is hidden from them. */
  yourResponseLabel?: string;
  participants: readonly PersonalAppointmentParticipant[];
};

export type PersonalAppointmentDraft = {
  title: string;
  /** Local date-time input values. */
  start: string;
  end: string;
  scope: "this" | "following";
};

export type PersonalCalendarEventPageProps = {
  frameId?: string;
  calendarHref: string;
  /** False when the person is acting in another account's context. */
  personalContext: boolean;
  appointment: QueryViewState;
  /** Undefined once loaded means the appointment is unavailable. */
  event?: PersonalAppointment;
  onRetry?: () => void;
  /** The appointment is scheduled and has not ended. */
  open: boolean;
  onAddToCalendar: () => void;
  /** The meeting link region, owned by the application. */
  meetingLink?: ReactNode;
  /** The viewer is an invitee and the appointment is open. */
  canReply: boolean;
  currentResponse?: PersonalAppointmentResponse | "invited";
  reply: PageCommandState;
  onReply: (response: PersonalAppointmentResponse) => void;
  /** The viewer organizes the appointment and it is open. */
  canManage: boolean;
  /** Scheduled appointments from this one onward in its series; more than one offers series actions. */
  followingCount?: number;
  draft: PersonalAppointmentDraft;
  onDraftChange: (draft: PersonalAppointmentDraft) => void;
  draftErrors?: Partial<Record<keyof PersonalAppointmentDraft, string>>;
  /** The change form has unsaved edits. */
  dirty?: boolean;
  change: PageCommandState;
  onSaveChange: () => void;
  cancellation: PageCommandState;
  /** Called after the person confirms. */
  onCancel: () => void;
  seriesCancellation: PageCommandState;
  /** Called after the person confirms. */
  onCancelFollowing: () => void;
};

const responses: readonly [PersonalAppointmentResponse, string][] = [
  ["accepted", "Accept"],
  ["tentative", "Tentative"],
  ["declined", "Decline"],
];

/** Closes a confirmation once its command is accepted; failures stay in the dialog. */
function useConfirmation(state: PageCommandState) {
  const [open, setOpen] = useState(false);
  const [observed, setObserved] = useState(state.kind);
  if (observed !== state.kind) {
    setObserved(state.kind);
    if (state.kind === "accepted") setOpen(false);
  }
  return [open, setOpen] as const;
}

/** A personal appointment on the calendar: facts, reply, changes and participants. */
export function PersonalCalendarEventPage({
  frameId,
  calendarHref,
  personalContext,
  appointment,
  event,
  onRetry,
  open,
  onAddToCalendar,
  meetingLink,
  canReply,
  currentResponse,
  reply,
  onReply,
  canManage,
  followingCount = 0,
  draft,
  onDraftChange,
  draftErrors = {},
  dirty = false,
  change,
  onSaveChange,
  cancellation,
  onCancel,
  seriesCancellation,
  onCancelFollowing,
}: PersonalCalendarEventPageProps) {
  const [confirmCancel, setConfirmCancel] = useConfirmation(cancellation);
  const [confirmSeriesCancel, setConfirmSeriesCancel] = useConfirmation(seriesCancellation);
  const saving = change.kind === "pending";
  const series = followingCount > 1;
  return (
    <PageFrame id={frameId} width="reading">
      <PageHeader
        title={event?.title ?? "Appointment"}
        subtitle="A personal appointment. This record is not a community event and it is not attendance."
        actions={
          <Button asChild variant="outline">
            <a href={calendarHref}>Back to calendar</a>
          </Button>
        }
      />
      {!personalContext ? (
        <Notice tone="info">Switch to your own account context to see this appointment.</Notice>
      ) : (
        <QueryState
          state={appointment.kind === "ready" ? { ...appointment, isEmpty: !event } : appointment}
          empty={<EmptyState title="Appointment unavailable" />}
          onRetry={onRetry}
        >
          {event && (
            <Stack>
              <RecordFacts
                items={[
                  { label: "Type", value: "Personal appointment" },
                  { label: "Status", value: event.statusLabel },
                  ...(event.organizationName
                    ? [
                        {
                          label: "Organization",
                          value: event.organizationHref ? (
                            <Link variant="standalone" href={event.organizationHref}>
                              {event.organizationName}
                            </Link>
                          ) : (
                            event.organizationName
                          ),
                        },
                      ]
                    : []),
                  ...(event.related
                    ? [
                        {
                          label: event.related.kindLabel,
                          value: event.related.href ? (
                            <Link variant="standalone" href={event.related.href}>
                              {event.related.label}
                            </Link>
                          ) : (
                            event.related.label
                          ),
                        },
                      ]
                    : []),
                  { label: "Starts", value: <time dateTime={event.startsAt}>{event.startsLabel}</time> },
                  { label: "Ends", value: <time dateTime={event.endsAt}>{event.endsLabel}</time> },
                  { label: "Time zone", value: event.timezone },
                  ...(event.repeatsLabel ? [{ label: "Repeats", value: event.repeatsLabel }] : []),
                  { label: "Your response", value: event.yourResponseLabel ?? "Hidden" },
                ]}
              />
              {open && (
                <Inline>
                  <Button type="button" variant="outline" onClick={onAddToCalendar}>
                    Add to calendar
                  </Button>
                </Inline>
              )}
              {meetingLink}
              {canReply && (
                <Inline role="group" aria-label="Reply">
                  {responses.map(([value, label]) => (
                    <Button
                      key={value}
                      type="button"
                      variant={currentResponse === value ? "secondary" : "outline"}
                      aria-pressed={currentResponse === value}
                      disabled={reply.kind === "pending"}
                      onClick={() => onReply(value)}
                    >
                      {label}
                    </Button>
                  ))}
                </Inline>
              )}
              {reply.kind === "failed" && <Notice tone="attention">{reply.detail}</Notice>}
              {reply.kind === "accepted" && <Notice tone="success">{reply.detail}</Notice>}
              {canManage && (
                <Panel
                  title="Change appointment"
                  description="Times are in your local time. Moving the time asks invitees to answer again."
                >
                  <form
                    onSubmit={(formEvent) => {
                      formEvent.preventDefault();
                      if (!saving) onSaveChange();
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
                        {series && (
                          <Field
                            label="Apply to"
                            description="Later appointments keep their place in the pattern at the new time."
                            error={draftErrors.scope}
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
                      <PageCommandNotice state={change} />
                      <ActionFooter layout="form">
                        <Button type="submit" disabled={saving} loading={saving}>
                          {saving ? "Saving..." : "Save changes"}
                        </Button>
                      </ActionFooter>
                    </Stack>
                  </form>
                  <Inline>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={cancellation.kind === "pending"}
                      onClick={() => setConfirmCancel(true)}
                    >
                      Cancel appointment
                    </Button>
                    {series && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={seriesCancellation.kind === "pending"}
                        onClick={() => setConfirmSeriesCancel(true)}
                      >
                        Cancel this and following
                      </Button>
                    )}
                  </Inline>
                </Panel>
              )}
              <ActionDialog
                open={confirmCancel}
                title="Cancel this appointment?"
                description="The appointment stays on each participant's calendar as cancelled."
                confirmLabel="Cancel appointment"
                destructive
                pending={cancellation.kind === "pending"}
                onConfirm={onCancel}
                onClose={() => setConfirmCancel(false)}
              >
                {cancellation.kind === "failed" && <Notice tone="danger">{cancellation.detail}</Notice>}
              </ActionDialog>
              <ActionDialog
                open={confirmSeriesCancel}
                title="Cancel this and following appointments?"
                description={`${followingCount} scheduled appointments from this one onward are cancelled. Earlier appointments are unchanged.`}
                confirmLabel="Cancel appointments"
                destructive
                pending={seriesCancellation.kind === "pending"}
                onConfirm={onCancelFollowing}
                onClose={() => setConfirmSeriesCancel(false)}
              >
                {seriesCancellation.kind === "failed" && <Notice tone="danger">{seriesCancellation.detail}</Notice>}
              </ActionDialog>
              <PageSection title="Participants">
                <RecordList label="Participants" presentation="plain">
                  {event.participants.map((participant) => (
                    <RecordRow
                      key={participant.id}
                      title={participant.name}
                      status={<StatusBadge>{participant.role === "organizer" ? "Organizer" : "Invitee"}</StatusBadge>}
                      detail={
                        <>
                          {participant.responseLabel}
                          {participant.respondedAt && (
                            <>
                              {" · "}
                              <time dateTime={participant.respondedAt}>{participant.respondedLabel}</time>
                            </>
                          )}
                        </>
                      }
                    />
                  ))}
                </RecordList>
              </PageSection>
            </Stack>
          )}
        </QueryState>
      )}
    </PageFrame>
  );
}
