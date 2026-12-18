// Local conference fixture. Production authorization and persistence remain Becomuna-owned.
export const conferenceSlots = [
  { id: "conf-slot-1", date: "2026-12-10", start: 900, end: 930, label: "Dec 10 · 3:00 PM Pacific" },
  { id: "conf-slot-2", date: "2026-12-11", start: 840, end: 870, label: "Dec 11 · 2:00 PM Pacific" },
] as const;

/** A fixture slot id, or a slot created in the reference app (`conf-slot-<n>`). */
type SlotId = string;
type Visibility = "staff_private" | "authorized_participants";
/** The seeded series the fixture slots belong to. */
export const mainConferenceSeries = { id: "conf-series-1", title: "Learning progress conferences" } as const;
/** A conference series created in the reference app. */
export type ConferenceSeries = { id: string; title: string; state: "draft" | "published" };
/** A conference slot created in the reference app; minutes are Pacific wall-clock minutes. */
export type CustomConferenceSlot = { id: string; seriesId: string; date: string; start: number; end: number };
type Booking = {
  id: string;
  slotId: SlotId;
  state: "booked" | "cancelled" | "completed" | "no_show";
  replacedBookingId?: string;
  preparation?: { body: string; visibility: Visibility };
  outcome?: { body: string; visibility: Visibility };
};

export type ConferenceState = {
  series: "none" | "draft" | "published";
  slots: SlotId[];
  bookings: Booking[];
  /** Series created in the reference app, besides the seeded one. */
  otherSeries?: ConferenceSeries[];
  /** Slots created in the reference app. */
  customSlots?: CustomConferenceSlot[];
};

/** "Dec 14 · 3:30 PM Pacific", the fixture slots' label format. */
export function conferenceSlotLabel(date: string, start: number) {
  const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(date + "T12:00:00Z"),
  );
  const hour = Math.floor(start / 60);
  const minute = start % 60;
  return (
    day + " · " + (hour % 12 || 12) + ":" + String(minute).padStart(2, "0") + (hour < 12 ? " AM" : " PM") + " Pacific"
  );
}

/** Every slot of every series, fixture and created, with its series id and label. */
export function allConferenceSlots(state: ConferenceState) {
  return [
    ...conferenceSlots
      .filter((slot) => state.slots.includes(slot.id))
      .map((slot) => ({ ...slot, seriesId: mainConferenceSeries.id as string })),
    ...(state.customSlots ?? []).map((slot) => ({ ...slot, label: conferenceSlotLabel(slot.date, slot.start) })),
  ];
}

function seriesPublished(state: ConferenceState, seriesId: string) {
  return seriesId === mainConferenceSeries.id
    ? state.series === "published"
    : state.otherSeries?.some((series) => series.id === seriesId && series.state === "published") === true;
}

export function initialConferences(): ConferenceState {
  return {
    series: "published",
    slots: ["conf-slot-1", "conf-slot-2"],
    bookings: [{ id: "conf-1", slotId: "conf-slot-1", state: "booked" }],
  };
}

export function restoreConferences(raw: unknown): ConferenceState {
  if (!raw || typeof raw !== "object") return initialConferences();
  const value = raw as Partial<ConferenceState>;
  if (
    !["none", "draft", "published"].includes(value.series ?? "") ||
    !Array.isArray(value.bookings) ||
    !Array.isArray(value.slots)
  )
    return initialConferences();
  const slots = conferenceSlots.filter((slot) => value.slots?.includes(slot.id)).map((slot) => slot.id);
  const otherSeries: ConferenceSeries[] = [];
  for (const item of Array.isArray(value.otherSeries) ? value.otherSeries.slice(0, 50) : []) {
    if (
      item &&
      typeof item.id === "string" &&
      /^conf-series-([2-9]|[1-9]\d+)$/.test(item.id) &&
      !otherSeries.some((row) => row.id === item.id) &&
      typeof item.title === "string" &&
      item.title.trim() &&
      (item.state === "draft" || item.state === "published")
    )
      otherSeries.push({ id: item.id, title: item.title.trim().slice(0, 120), state: item.state });
  }
  const seriesIds = [mainConferenceSeries.id as string, ...otherSeries.map((row) => row.id)];
  const customSlots: CustomConferenceSlot[] = [];
  for (const item of Array.isArray(value.customSlots) ? value.customSlots.slice(0, 200) : []) {
    if (
      item &&
      typeof item.id === "string" &&
      /^conf-slot-([3-9]|[1-9]\d+)$/.test(item.id) &&
      !customSlots.some((row) => row.id === item.id) &&
      seriesIds.includes(item.seriesId) &&
      typeof item.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
      Number.isInteger(item.start) &&
      Number.isInteger(item.end) &&
      item.start >= 0 &&
      item.end <= 1440 &&
      item.end > item.start
    )
      customSlots.push({ id: item.id, seriesId: item.seriesId, date: item.date, start: item.start, end: item.end });
  }
  const slotIds = [...slots, ...customSlots.map((slot) => slot.id)];
  const ids = new Set<string>();
  const bookings = value.bookings.filter(
    (booking) =>
      booking &&
      typeof booking.id === "string" &&
      /^conf-\d+$/.test(booking.id) &&
      !ids.has(booking.id) &&
      slotIds.includes(booking.slotId) &&
      ["booked", "cancelled", "completed", "no_show"].includes(booking.state) &&
      !!ids.add(booking.id),
  );
  return {
    series: value.series!,
    slots,
    bookings,
    ...(otherSeries.length ? { otherSeries } : {}),
    ...(customSlots.length ? { customSlots } : {}),
  };
}

export function availableSlots(state: ConferenceState) {
  return allConferenceSlots(state).filter(
    (slot) =>
      seriesPublished(state, slot.seriesId) &&
      !state.bookings.some((booking) => booking.slotId === slot.id && booking.state !== "cancelled"),
  );
}

/** Adds a draft series. */
export function createConferenceSeries(state: ConferenceState, title: string): ConferenceState {
  if (!title.trim()) return state;
  if (state.series === "none") return { ...state, series: "draft" };
  const ids = (state.otherSeries ?? []).map((row) => Number(row.id.slice(12)));
  const next = "conf-series-" + (Math.max(1, ...ids) + 1);
  return {
    ...state,
    otherSeries: [...(state.otherSeries ?? []), { id: next, title: title.trim().slice(0, 120), state: "draft" }],
  };
}

export function publishConferenceSeries(state: ConferenceState, seriesId: string): ConferenceState {
  if (seriesId === mainConferenceSeries.id) return state.series === "draft" ? { ...state, series: "published" } : state;
  if (!state.otherSeries?.some((row) => row.id === seriesId && row.state === "draft")) return state;
  return {
    ...state,
    otherSeries: state.otherSeries.map((row) => (row.id === seriesId ? { ...row, state: "published" as const } : row)),
  };
}

/** Adds bookable slots to a series; overlapping slots in the same series are skipped. */
export function addConferenceSlots(
  state: ConferenceState,
  seriesId: string,
  slots: readonly { date: string; start: number; end: number }[],
): ConferenceState {
  const known =
    seriesId === mainConferenceSeries.id
      ? state.series !== "none"
      : !!state.otherSeries?.some((row) => row.id === seriesId);
  if (!known) return state;
  const existing = allConferenceSlots(state).filter((slot) => slot.seriesId === seriesId);
  let counter = Math.max(2, ...(state.customSlots ?? []).map((slot) => Number(slot.id.slice(10))));
  const added: CustomConferenceSlot[] = [];
  for (const slot of slots) {
    if (slot.end <= slot.start || slot.start < 0 || slot.end > 1440) continue;
    if ([...existing, ...added].some((row) => row.date === slot.date && row.start < slot.end && row.end > slot.start))
      continue;
    counter += 1;
    added.push({ id: "conf-slot-" + counter, seriesId, ...slot });
  }
  return added.length ? { ...state, customSlots: [...(state.customSlots ?? []), ...added] } : state;
}

export function bookConference(state: ConferenceState, slotId: SlotId, replacementId?: string): ConferenceState {
  if (!availableSlots(state).some((slot) => slot.id === slotId)) return state;
  const current = state.bookings.find((booking) => booking.state === "booked");
  if (current?.id !== replacementId) return state;
  const id = "conf-" + (Math.max(0, ...state.bookings.map((booking) => Number(booking.id.slice(5)))) + 1);
  const booking: Booking = {
    id,
    slotId,
    state: "booked",
    ...(replacementId ? { replacedBookingId: replacementId } : {}),
  };
  return {
    ...state,
    bookings: [
      ...state.bookings.map((row): Booking => (row.id === replacementId ? { ...row, state: "cancelled" } : row)),
      booking,
    ],
  };
}

export function cancelConference(state: ConferenceState, id: string): ConferenceState {
  return changeBooking(state, id, (booking) => ({ ...booking, state: "cancelled" }));
}

function changeBooking(state: ConferenceState, id: string, change: (booking: Booking) => Booking): ConferenceState {
  if (!state.bookings.some((booking) => booking.id === id && booking.state === "booked")) return state;
  return { ...state, bookings: state.bookings.map((booking) => (booking.id === id ? change(booking) : booking)) };
}

export function prepareConference(state: ConferenceState, id: string, body: string, visibility: Visibility) {
  if (!body.trim()) return state;
  return changeBooking(state, id, (booking) => ({ ...booking, preparation: { body: body.trim(), visibility } }));
}

export function completeConference(
  state: ConferenceState,
  id: string,
  body: string,
  visibility: Visibility,
  outcome: "held" | "no_show",
) {
  if (!body.trim()) return state;
  return changeBooking(state, id, (booking) => ({
    ...booking,
    state: outcome === "held" ? "completed" : "no_show",
    outcome: { body: body.trim(), visibility },
  }));
}
