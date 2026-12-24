import { useState } from "react";
import { reportReferenceAction } from "./reference-activity";
import {
  CheckboxField,
  Panel,
  Stack,
  type NewPersonalAppointmentDraft,
  type PageCommandState,
} from "@becomuna/brentwood";
import { overlappingCalendarEntries } from "./calendar-state";
import {
  effectiveAppointments,
  minuteOf,
  planAppointments,
  referenceToday,
  shiftDate,
  storeAppointments,
} from "./calendar-pages-state";
import { workspaceName } from "./learner-account-state";
import { personas, type Persona, type Workspace } from "./persona";
import type { PilotState } from "./state";

const personNames: Record<Persona, string> = {
  dashboard: "Alex Morgan",
  adult: "Danielle Mitchell",
  olderAdult: "Evelyn Brooks",
  family: "Morgan family",
  teaching: "Jordan Williams",
  practice: "Marcus Johnson",
  facilitation: "Room facilitator",
  registrar: "Registrar",
  siteHome: "Community Learning Center",
  shcuExecutive: "SHCU executive sponsor",
  intelligence: "Network leader",
  platform: "Platform administrator",
};

const idle: PageCommandState = { kind: "idle" };
export function personName(state: PilotState, workspace: Workspace) {
  return workspaceName(state, workspace, personNames);
}
/** A one-hour draft starting at a chosen time slot. */
function startAt(start: string) {
  const [date, time] = start.split("T") as [string, string];
  const minute = Math.min(minuteOf(time) + 60, 1439);
  return {
    start,
    end: date + "T" + String(Math.floor(minute / 60)).padStart(2, "0") + ":" + String(minute % 60).padStart(2, "0"),
  };
}

const blankAppointment: NewPersonalAppointmentDraft = {
  title: "",
  start: shiftDate(referenceToday, 1) + "T09:00",
  end: shiftDate(referenceToday, 1) + "T09:30",
  repeat: "none",
  interval: "1",
  count: "2",
};

export function useAppointmentCreation({
  state,
  update,
  dataKey,
  start,
  project,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  dataKey: Workspace;
  start?: string;
  project: (state: PilotState, workspace: Workspace) => ReturnType<typeof import("./calendar").projectCalendar>;
}) {
  const [draft, setDraft] = useState(() => (start ? { ...blankAppointment, ...startAt(start) } : blankAppointment));
  const [invitees, setInvitees] = useState<Workspace[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof NewPersonalAppointmentDraft, string>>>({});
  const [add, setAdd] = useState<PageCommandState>(idle);
  const candidates = [...personas, ...state.learnerAccounts.map((row) => row.id as Workspace)].filter(
    (item) => item !== dataKey && !["intelligence", "shcuExecutive", "platform"].includes(item),
  );
  const dirty =
    invitees.length > 0 ||
    (Object.keys(draft) as (keyof NewPersonalAppointmentDraft)[]).some((key) => draft[key] !== blankAppointment[key]);
  function reset(nextStart?: string) {
    setDraft(nextStart ? { ...blankAppointment, ...startAt(nextStart) } : blankAppointment);
    setInvitees([]);
    setErrors({});
    setAdd(idle);
  }
  return {
    invitees: (
      <Panel
        title="Invitees"
        description="Invitations appear on each person's calendar. No external invitations are sent."
      >
        <Stack gap="compact">
          {candidates.map((item) => (
            <CheckboxField
              key={item}
              label={personName(state, item)}
              checked={invitees.includes(item)}
              onChange={(event) =>
                setInvitees(event.target.checked ? [...invitees, item] : invitees.filter((invitee) => invitee !== item))
              }
            />
          ))}
        </Stack>
      </Panel>
    ),
    reset,
    form: {
      draft,
      onDraftChange: setDraft,
      errors,
      dirty: dirty && add.kind !== "accepted",
      command: add,
      onSubmit: () => {
        reportReferenceAction("calendar.appointment.create");
        const plan = planAppointments(draft, dataKey, invitees, "personal-" + crypto.randomUUID());
        setErrors(plan.errors);
        if (!plan.events.length)
          return setAdd({ kind: "failed", detail: "Check the highlighted fields and try again." });
        const calendarEvents = storeAppointments(state.calendarEvents, plan.events);
        const withAppointments = { ...state, calendarEvents: effectiveAppointments(state.calendarEvents) };
        const busy = invitees.filter((invitee) =>
          plan.events.some((event) => overlappingCalendarEntries(project(withAppointments, invitee), event).length > 0),
        );
        update({ ...state, calendarEvents });
        setDraft(blankAppointment);
        setInvitees([]);
        setAdd({
          kind: "accepted",
          detail:
            (plan.events.length > 1
              ? plan.events.length + " appointments added to your calendar."
              : "Appointment added to your calendar.") +
            (busy.length
              ? " " +
                busy.map((invitee) => personName(state, invitee)).join(", ") +
                (busy.length > 1 ? " are" : " is") +
                " already busy at that time."
              : ""),
        });
      },
    },
  };
}
