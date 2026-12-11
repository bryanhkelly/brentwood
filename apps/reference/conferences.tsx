import { useState } from "react";
import {
  Button,
  CollaborationDirectoryPage,
  Drawer,
  Field,
  Link,
  Notice,
  Panel,
  RecordFacts,
  Select,
  Stack,
  Textarea,
  Typography,
  useFormValidation,
} from "@becomuna/brentwood";
import {
  availableSlots,
  bookConference,
  cancelConference,
  completeConference,
  conferenceSlots,
  prepareConference,
  type ConferenceState,
} from "./conference-state";
import type { Persona } from "./persona";
import { routes } from "./routes";

export function ConferenceExperience({
  state,
  persona,
  update,
}: {
  state: ConferenceState;
  persona: Persona;
  update: (state: ConferenceState) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [note, setNote] = useState("");
  const noteCheck = useFormValidation(
    note.trim() ? [] : [{ id: "conference-note", label: "Conference note", message: "Enter a conference note." }],
  );
  const [visibility, setVisibility] = useState<"staff_private" | "authorized_participants">("staff_private");
  const staff = persona === "teaching";
  const guardian = persona === "family";
  const allowed = staff || guardian;
  const open = state.bookings.find((booking) => booking.state === "booked");
  const booking = state.bookings.find((row) => row.id === selected);
  const slots = availableSlots(state);
  const slot = conferenceSlots.find((row) => row.id === selected);
  const bookedSlot = conferenceSlots.find((row) => row.id === booking?.slotId);
  const title = "Learning progress conference";
  const labels = { booked: "Booked", cancelled: "Cancelled", completed: "Completed", no_show: "No show" } as const;
  const select = (id: string) => {
    setNote("");
    setSelected(id);
  };
  return (
    <>
      <CollaborationDirectoryPage
        kind="conferences"
        context="Alex Morgan · AI & Digital Skills"
        query={query}
        onQueryChange={setQuery}
        onOpen={select}
        state={
          allowed
            ? {
                kind: "ready",
                rows: state.bookings
                  .filter((row) => (title + " " + labels[row.state]).toLowerCase().includes(query.toLowerCase()))
                  .map((row) => ({
                    id: row.id,
                    title,
                    person: staff ? "Morgan family guardian" : "Jordan Williams",
                    date: conferenceSlots.find((item) => item.id === row.slotId)?.label ?? "Unavailable",
                    context: "Alex Morgan · AI & Digital Skills",
                    participation: row.state === "completed" ? "Held" : row.state === "no_show" ? "No show" : "—",
                    status: {
                      label: labels[row.state],
                      tone: row.state === "completed" ? "success" : row.state === "booked" ? "info" : "neutral",
                    },
                    openAllowed: true,
                  })),
              }
            : { kind: "restricted", message: "Switch to the guardian or teacher workspace to review conferences." }
        }
        summary={[
          { label: "Series", value: state.series === "published" ? "Published" : state.series },
          { label: "Available appointments", value: String(slots.length) },
          {
            label: "Booked appointments",
            value: String(state.bookings.filter((row) => row.state === "booked").length),
          },
        ]}
        supportingContent={
          guardian ? (
            <Panel title="Available appointments">
              <Stack>
                {slots.length === 0 && <Notice>No available appointments.</Notice>}
                {slots.map((row) => (
                  <Button key={row.id} variant="outline" onClick={() => select(row.id)}>
                    {row.label}
                  </Button>
                ))}
              </Stack>
            </Panel>
          ) : undefined
        }
      />
      <Drawer
        open={allowed && !!selected}
        title={booking ? title : "Available appointment"}
        onClose={() => setSelected("")}
      >
        <Stack gap="relaxed">
          {booking && (
            <>
              <RecordFacts
                items={[
                  { label: "Time", value: bookedSlot?.label ?? "Unavailable" },
                  { label: "Booking status", value: labels[booking.state] },
                  { label: "Learner", value: "Alex Morgan" },
                  ...(booking.replacedBookingId ? [{ label: "Replaces", value: booking.replacedBookingId }] : []),
                ]}
              />
              {[booking.preparation, booking.outcome].map((item, index) =>
                item && (staff || item.visibility === "authorized_participants") ? (
                  <Panel key={index} title={index === 0 ? "Preparation" : "Outcome note"}>
                    <Typography>{item.body}</Typography>
                    <Typography variant="caption" tone="muted">
                      {item.visibility === "staff_private" ? "Staff only" : "Authorized participants"}
                    </Typography>
                  </Panel>
                ) : null,
              )}
              {booking.state === "booked" && guardian && (
                <Button variant="destructive" onClick={() => update(cancelConference(state, booking.id))}>
                  Cancel booking
                </Button>
              )}
              {booking.state === "booked" && staff && (
                <>
                  <Field label="Conference note" required error={noteCheck.error("conference-note")}>
                    <Textarea id="conference-note" value={note} onChange={(event) => setNote(event.target.value)} />
                  </Field>
                  <Field label="Note visibility">
                    <Select
                      value={visibility}
                      onChange={(event) =>
                        setVisibility(
                          event.target.value === "staff_private" ? "staff_private" : "authorized_participants",
                        )
                      }
                    >
                      <option value="staff_private">Staff only</option>
                      <option value="authorized_participants">Authorized participants</option>
                    </Select>
                  </Field>
                  <Button
                    onClick={() => noteCheck.check() && update(prepareConference(state, booking.id, note, visibility))}
                  >
                    Save preparation
                  </Button>
                  <Button
                    onClick={() =>
                      noteCheck.check() && update(completeConference(state, booking.id, note, visibility, "held"))
                    }
                  >
                    Record held conference
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      noteCheck.check() && update(completeConference(state, booking.id, note, visibility, "no_show"))
                    }
                  >
                    Record no show
                  </Button>
                </>
              )}
            </>
          )}
          {slot && guardian && (
            <>
              <RecordFacts
                items={[
                  { label: "Time", value: slot.label },
                  { label: "Learner", value: "Alex Morgan" },
                ]}
              />
              <Button
                disabled={!slots.some((row) => row.id === slot.id)}
                onClick={() => {
                  update(bookConference(state, slot.id, open?.id));
                  setSelected("");
                }}
              >
                {open ? "Reschedule booking" : "Confirm booking"}
              </Button>
            </>
          )}
          <Link href={"#" + routes.calendar.path}>View calendar</Link>
        </Stack>
      </Drawer>
    </>
  );
}
