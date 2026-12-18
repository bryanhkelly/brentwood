import type { ReactNode } from "react";
import { Grid } from "../ui/layout";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import type { QueryViewState } from "./query-state";
import { Panel } from "./workspace-panel";

export type ConferenceSeriesItem = {
  id: string;
  title: string;
  state: string;
  slotCount: number;
};

export type ConferenceBookingItem = {
  id: string;
  title: string;
  /** Scheduled window already formatted by the caller, or "Not scheduled". */
  window: string;
  learnerId: string;
  state: string;
};

/**
 * The application's conference command forms. Each form owns its fields, request,
 * retry identity, receipt and readback; the page owns their placement and headings.
 */
export type ConferencesPageForms = {
  /** Read authorized slots for a dependent learner. */
  availableSlots: ReactNode;
  book: ReactNode;
  reschedule: ReactNode;
  cancel: ReactNode;
  createSeries: ReactNode;
  publishSeries: ReactNode;
  createSlot: ReactNode;
  /** Recurring weekly office-hour slots. */
  officeHours: ReactNode;
  prepare: ReactNode;
  complete: ReactNode;
  /** Read permitted conference notes for a booking. */
  readNotes: ReactNode;
};

export type ConferencesPageProps = {
  frameId?: string;
  series: QueryViewState;
  seriesItems: readonly ConferenceSeriesItem[];
  onRetrySeries?: () => void;
  bookings: QueryViewState;
  bookingItems: readonly ConferenceBookingItem[];
  onRetryBookings?: () => void;
  forms: ConferencesPageForms;
};

const seriesColumns: DirectoryColumn<ConferenceSeriesItem>[] = [
  { id: "title", title: "Series", render: (item) => item.title },
  { id: "state", title: "State", render: (item) => item.state },
  { id: "slots", title: "Slots", render: (item) => item.slotCount },
];

const bookingColumns: DirectoryColumn<ConferenceBookingItem>[] = [
  { id: "title", title: "Conference", render: (item) => item.title },
  { id: "window", title: "Scheduled time", render: (item) => item.window },
  { id: "learner", title: "Learner", render: (item) => item.learnerId },
  { id: "state", title: "State", render: (item) => item.state },
];

/** Parent-teacher conference series, bookings and the commands that schedule, prepare and complete them. */
export function ConferencesPage({
  frameId,
  series,
  seriesItems,
  onRetrySeries,
  bookings,
  bookingItems,
  onRetryBookings,
  forms,
}: ConferencesPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Parent-teacher conferences"
        subtitle="Authorized dependent availability, booking, rescheduling, preparation, and actual conference outcome."
      />
      <Notice tone="info">
        A booking reserves a slot. It is not proof that a conference was held. Times are rendered from server-provided
        timestamps in the browser&apos;s locale; the booking request still uses the canonical learner and slot
        identifiers.
      </Notice>
      <Grid columns={2}>
        <Panel title="Conference series">
          <DirectoryTable
            label="Conference series"
            caption="Authorized conference series for the current operation."
            rows={seriesItems}
            columns={seriesColumns}
            rowKey={(item) => item.id}
            state={series}
            onRetry={onRetrySeries}
            empty={<EmptyState title="No conference series" kind="records" />}
          />
        </Panel>
        <Panel title="Conference bookings">
          <DirectoryTable
            label="Conference bookings"
            caption="Authorized bookings and conference states for this context."
            rows={bookingItems}
            columns={bookingColumns}
            rowKey={(item) => item.id}
            state={bookings}
            onRetry={onRetryBookings}
            empty={<EmptyState title="No conference bookings" kind="records" />}
          />
        </Panel>
      </Grid>
      <Panel title="Available slots for a learner">{forms.availableSlots}</Panel>
      <Grid columns={2}>
        <Panel title="Book conference">{forms.book}</Panel>
        <Panel title="Reschedule booking">{forms.reschedule}</Panel>
        <Panel title="Cancel booking">{forms.cancel}</Panel>
        <Panel title="Create conference series">{forms.createSeries}</Panel>
        <Panel title="Publish conference series">{forms.publishSeries}</Panel>
        <Panel title="Create conference slot">{forms.createSlot}</Panel>
        <Panel
          title="Office hours"
          description="Back-to-back bookable slots at the same local time every week, in the calendar's time zone."
        >
          {forms.officeHours}
        </Panel>
        <Panel title="Prepare conference">{forms.prepare}</Panel>
        <Panel title="Complete conference">{forms.complete}</Panel>
        <Panel title="Read permitted conference notes">{forms.readNotes}</Panel>
      </Grid>
    </PageFrame>
  );
}
