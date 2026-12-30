import type { ReactNode } from "react";
import { Grid } from "../ui/layout";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import type { QueryViewState } from "./query-state";
import { StatusBadge, Panel } from "./workspace-panel";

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
  /** The learner's name. */
  learner: string;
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
  { id: "state", title: "Status", render: (item) => <StatusBadge>{item.state}</StatusBadge> },
  { id: "slots", title: "Slots", render: (item) => item.slotCount },
];

const bookingColumns: DirectoryColumn<ConferenceBookingItem>[] = [
  { id: "title", title: "Conference", render: (item) => item.title },
  { id: "window", title: "Scheduled time", render: (item) => item.window },
  { id: "learner", title: "Learner", render: (item) => item.learner },
  { id: "state", title: "Status", render: (item) => <StatusBadge>{item.state}</StatusBadge> },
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
      <PageHeader title="Parent-teacher conferences" subtitle="Book and manage meetings with teachers." />
      <Notice tone="info">Times are shown in your time zone.</Notice>
      <Grid columns={2}>
        <Panel title="Conference series">
          <DirectoryTable
            label="Conference series"
            caption="Conferences your school is offering."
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
            caption="Your booked conferences."
            rows={bookingItems}
            columns={bookingColumns}
            rowKey={(item) => item.id}
            state={bookings}
            onRetry={onRetryBookings}
            empty={<EmptyState title="No conference bookings" kind="records" />}
          />
        </Panel>
      </Grid>
      <Panel title="Find available times">{forms.availableSlots}</Panel>
      <Grid columns={2}>
        <Panel title="Book a conference">{forms.book}</Panel>
        <Panel title="Change a conference">{forms.reschedule}</Panel>
        <Panel title="Cancel a conference">{forms.cancel}</Panel>
        <Panel title="Set up conferences">{forms.createSeries}</Panel>
        <Panel title="Open conferences for booking">{forms.publishSeries}</Panel>
        <Panel title="Add a time">{forms.createSlot}</Panel>
        <Panel title="Office hours" description="Offer the same times every week.">
          {forms.officeHours}
        </Panel>
        <Panel title="Prepare for a conference">{forms.prepare}</Panel>
        <Panel title="Record how it went">{forms.complete}</Panel>
        <Panel title="Read conference notes">{forms.readNotes}</Panel>
      </Grid>
    </PageFrame>
  );
}
