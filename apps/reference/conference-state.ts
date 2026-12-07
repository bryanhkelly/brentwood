// Local conference fixture. Production authorization and persistence remain Becomuna-owned.
export const conferenceSlots = [
  { id: "conf-slot-1", date: "2026-12-10", start: 900, end: 930, label: "Dec 10 · 3:00 PM Pacific" },
  { id: "conf-slot-2", date: "2026-12-11", start: 840, end: 870, label: "Dec 11 · 2:00 PM Pacific" },
] as const;

type SlotId = (typeof conferenceSlots)[number]["id"];
type Visibility = "staff_private" | "authorized_participants";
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
};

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
  const ids = new Set<string>();
  const bookings = value.bookings.filter(
    (booking) =>
      booking &&
      typeof booking.id === "string" &&
      /^conf-\d+$/.test(booking.id) &&
      !ids.has(booking.id) &&
      slots.includes(booking.slotId) &&
      ["booked", "cancelled", "completed", "no_show"].includes(booking.state) &&
      !!ids.add(booking.id),
  );
  return { series: value.series!, slots, bookings };
}

export function availableSlots(state: ConferenceState) {
  if (state.series !== "published") return [];
  return conferenceSlots.filter(
    (slot) =>
      state.slots.includes(slot.id) &&
      !state.bookings.some((booking) => booking.slotId === slot.id && booking.state !== "cancelled"),
  );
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
