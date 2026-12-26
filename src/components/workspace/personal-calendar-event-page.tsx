import { useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { ProductIcon } from "../ui/product-icon";
import { SegmentedControl } from "../ui/segmented-control";
import { ActionDialog } from "./action-dialog";
import { AppointmentChangeForm } from "./appointment-change-form";
import { EventPeopleList } from "./calendar-event-people";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordFacts } from "./record-layout";
import { Panel } from "./workspace-panel";

export type PersonalAppointmentResponse = "accepted" | "tentative" | "declined";

export type PersonalAppointmentParticipant = {
  id: string;
  name: string;
  role: "organizer" | "invitee";
  /** The reply, which selects its mark. Omitted reads as not yet answered. */
  response?: PersonalAppointmentResponse | "invited";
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
  /** The appointment is scheduled and has not ended; it can be added to another calendar and replied to. */
  open: boolean;
  onAddToCalendar: () => void;
  /** The meeting link region, owned by the application. */
  meetingLink?: ReactNode;
  /** The viewer is an invitee and the appointment is open. */
  canReply: boolean;
  currentResponse?: PersonalAppointmentResponse | "invited";
  reply: PageCommandState;
  onReply: (response: PersonalAppointmentResponse) => void;
  /** The viewer organizes the appointment and it is scheduled, including after it has ended. */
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
  /** Invitees the organizer can add or remove. Shown with the participant list. */
  invitees?: ReactNode;
};

const replyChoices = [
  { value: "accepted", label: "Accept" },
  { value: "tentative", label: "Maybe" },
  { value: "declined", label: "Decline" },
] as const;

/** The edit form stays open until its save is accepted. */
function useEditing(state: PageCommandState) {
  const [editing, setEditing] = useState(false);
  const [observed, setObserved] = useState(state.kind);
  if (observed !== state.kind) {
    setObserved(state.kind);
    if (state.kind === "accepted") setEditing(false);
  }
  return [editing, setEditing] as const;
}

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
  invitees,
}: PersonalCalendarEventPageProps) {
  const [confirmCancel, setConfirmCancel] = useConfirmation(cancellation);
  const [confirmSeriesCancel, setConfirmSeriesCancel] = useConfirmation(seriesCancellation);
  const [editing, setEditing] = useEditing(change);
  const series = followingCount > 1;
  return (
    <PageFrame id={frameId} width="reading">
      <PageHeader
        title={event?.title ?? "Appointment"}
        subtitle={
          event
            ? `${event.startsLabel} · ${event.participants.map((participant) => participant.name).join(", ") || "Just you"}`
            : "Appointment"
        }
        actions={
          <Inline>
            {event && canManage && !editing && (
              <>
                <Button type="button" onClick={() => setEditing(true)}>
                  <ProductIcon name="edit" />
                  Edit
                </Button>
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
              </>
            )}
            <Button asChild variant="outline">
              <a href={calendarHref}>Back to calendar</a>
            </Button>
          </Inline>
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
            <Stack gap="relaxed">
              {change.kind === "accepted" && !editing && <PageCommandNotice state={change} />}
              {editing && canManage ? (
                <Panel
                  title="Edit appointment"
                  description="Times are in your local time. Moving an upcoming appointment asks guests to answer again."
                >
                  <AppointmentChangeForm
                    draft={draft}
                    onDraftChange={onDraftChange}
                    errors={draftErrors}
                    dirty={dirty}
                    command={change}
                    onSubmit={onSaveChange}
                    onCancel={() => setEditing(false)}
                    followingCount={followingCount}
                    timezone={event.timezone}
                  />
                </Panel>
              ) : (
                <RecordFacts
                  items={[
                    { label: "Starts", value: <time dateTime={event.startsAt}>{event.startsLabel}</time> },
                    { label: "Ends", value: <time dateTime={event.endsAt}>{event.endsLabel}</time> },
                    { label: "Time zone", value: event.timezone },
                    ...(event.repeatsLabel ? [{ label: "Repeats", value: event.repeatsLabel }] : []),
                    { label: "Status", value: event.statusLabel },
                    ...(event.yourResponseLabel ? [{ label: "Your response", value: event.yourResponseLabel }] : []),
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
                  ]}
                />
              )}
              {open && !editing && (
                <Inline>
                  <Button type="button" variant="outline" onClick={onAddToCalendar}>
                    Add to calendar
                  </Button>
                </Inline>
              )}
              {meetingLink}
              {canReply && (
                <SegmentedControl
                  label="Your reply"
                  options={replyChoices}
                  value={currentResponse === "invited" || !currentResponse ? "" : currentResponse}
                  disabled={reply.kind === "pending"}
                  onValueChange={(value) => {
                    const choice = replyChoices.find((item) => item.value === value);
                    if (choice) onReply(choice.value);
                  }}
                />
              )}
              {reply.kind === "failed" && <Notice tone="attention">{reply.detail}</Notice>}
              {reply.kind === "accepted" && <Notice tone="success">{reply.detail}</Notice>}
              {cancellation.kind === "accepted" && <PageCommandNotice state={cancellation} />}
              {seriesCancellation.kind === "accepted" && <PageCommandNotice state={seriesCancellation} />}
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
                {invitees}
                <EventPeopleList
                  label="Participants"
                  people={event.participants.map((participant) => ({
                    id: participant.id,
                    name: participant.name,
                    ...(participant.role === "organizer" ? { roleLabel: "Organizer" } : {}),
                    response:
                      participant.response === "accepted" ||
                      participant.response === "tentative" ||
                      participant.response === "declined"
                        ? participant.response
                        : "awaiting",
                    responseLabel: participant.responseLabel,
                    ...(participant.respondedAt
                      ? {
                          detail: <time dateTime={participant.respondedAt}>{participant.respondedLabel}</time>,
                        }
                      : {}),
                  }))}
                />
              </PageSection>
            </Stack>
          )}
        </QueryState>
      )}
    </PageFrame>
  );
}
