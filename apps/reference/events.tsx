import { workspaceName } from "./learner-account-state";
import { useState } from "react";
import {
  Button,
  CollaborationDirectoryPage,
  Drawer,
  EventProfilePage,
  Field,
  Input,
  Inline,
  Link,
  Notice,
  Panel,
  RecordFacts,
  RecordAttribution,
  Select,
  Stack,
  Textarea,
  Typography,
} from "@becomuna/brentwood";
import { launchRooms, launchSchedule, launchSessionRoom } from "../../src/reference/fixtures/site-launch-state";
import {
  blankEvent,
  canManageEvents,
  canRegisterEvent,
  canViewEvent,
  changeEvent,
  eventCounts,
  eventTypes,
  type CommunityEvent,
  type EventCommand,
  type EventDraft,
} from "./event-state";
import { calendarPath, communityEventPath, publicEventPath, routes, type CalendarScope } from "./routes";
import { isStaffWorkspace, workspacePersona, type Persona, type Workspace } from "./persona";
import type { PilotState } from "./state";
import { AddToCalendar, downloadCalendar } from "./calendar";
import { SharePublicProfile } from "./learning-discovery";
import { siteAttribution } from "./profile-brand";
import { communityDateTile, communityScheduleLabel } from "./community-schedule";

const names: Record<Persona, string> = {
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
const statusLabels = {
  draft: "Draft",
  published: "Published",
  "in-progress": "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
} as const;
function status(event: CommunityEvent) {
  return {
    label: statusLabels[event.status],
    tone:
      event.status === "completed"
        ? ("success" as const)
        : event.status === "published" || event.status === "in-progress"
          ? ("info" as const)
          : ("neutral" as const),
  };
}
function schedule(event: CommunityEvent) {
  return communityScheduleLabel(event);
}

export function CommunityEventsExperience({
  id,
  scope,
  publicOnly = false,
  state,
  persona: workspace,
  update,
  go,
}: {
  id?: string;
  scope?: CalendarScope;
  publicOnly?: boolean;
  state: PilotState;
  /** A persona or a created learner; registrations belong to the workspace. */
  persona: Workspace;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const persona = workspacePersona(workspace);
  /** A seeded persona, a created learner, or a created staff member by their own record. */
  const personName = (key: string) => workspaceName(state, key, names);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [tab, setTab] = useState("overview");
  const [draft, setDraft] = useState<EventDraft>();
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<string>();
  const [followup, setFollowup] = useState<string>();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const event = state.communityEvents.find(
    (row) =>
      row.id === id &&
      canViewEvent(row, workspace) &&
      (!publicOnly || (row.owner === "siteHome" && row.audience === "public" && row.publishedOnce)),
  );
  const owner = event?.owner === workspace && !publicOnly;
  const scheduling = event?.status === "published";
  const visible = state.communityEvents.filter((row) => canViewEvent(row, workspace));
  // The community's rooms and public site belong to its seeded organizers; created staff name their location.
  const rooms = isStaffWorkspace(workspace) ? [] : launchRooms(state.launch);
  const resources = {
    ...(workspace === "siteHome" ? { publicSiteId: "community-learning-center" as const } : {}),
    rooms: rooms.map((r) => ({ id: r.id, capacity: Number(r.occupancy) })),
    bookings: launchSchedule(state.launch).flatMap((s) => {
      const room = launchSessionRoom(state.launch, s.id);
      return room ? [{ roomId: room.id, date: s.date, start: s.start, end: s.end }] : [];
    }),
  };
  function apply(command: EventCommand) {
    const result = changeEvent(state.communityEvents, workspace, command, resources);
    setError(result.error ?? "");
    if (result.error) return false;
    update({ ...state, communityEvents: result.rows });
    return true;
  }
  const editor = (
    <Drawer
      open={!!draft}
      title={scheduling ? "Reschedule event" : event ? "Edit event draft" : "Create event"}
      onClose={() => {
        setDraft(undefined);
        setError("");
      }}
    >
      {draft && (
        <Stack>
          <Field label="Event title" required>
            <Input
              readOnly={scheduling}
              maxLength={120}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </Field>
          <Field label="Event type">
            <Select
              disabled={scheduling}
              value={draft.type}
              onChange={(e) =>
                setDraft({ ...draft, type: eventTypes.find((type) => type === e.target.value) ?? "Workshop" })
              }
            >
              {eventTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </Select>
          </Field>
          <Field label="Description">
            <Textarea
              readOnly={scheduling}
              maxLength={2000}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
          </Field>
          <Field label="Date" required>
            <Input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          </Field>
          <Inline>
            <Field label="Start time" required>
              <Input type="time" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} />
            </Field>
            <Field label="End time" required>
              <Input type="time" value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} />
            </Field>
          </Inline>
          <Field
            label="Reserved room"
            description="Optional. Site rooms are checked against class sessions and published events."
          >
            <Select
              value={draft.roomId}
              onChange={(e) => {
                const room = rooms.find((r) => r.id === e.target.value);
                setDraft({ ...draft, roomId: room?.id ?? "", location: room?.room ?? "" });
              }}
            >
              <option value="">No managed room / online</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.room} · {room.occupancy} seats
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Location or online meeting" required>
            <Input
              maxLength={200}
              value={draft.location}
              readOnly={!!draft.roomId}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            />
          </Field>
          <Field label="Capacity" required>
            <Input
              readOnly={scheduling}
              type="number"
              min={1}
              max={10000}
              value={draft.capacity}
              onChange={(e) => setDraft({ ...draft, capacity: Number(e.target.value) })}
            />
          </Field>
          <Field label="Audience">
            <Select
              disabled={scheduling}
              value={draft.audience}
              onChange={(e) => setDraft({ ...draft, audience: e.target.value === "public" ? "public" : "community" })}
            >
              <option value="community">Community</option>
              <option value="public">Public discovery (reference)</option>
            </Select>
          </Field>
          {error && <Notice tone="attention">{error}</Notice>}
          <Inline>
            <Button
              onClick={() => {
                const nextId = event?.id ?? "event-" + crypto.randomUUID();
                if (apply({ kind: scheduling ? "reschedule" : event ? "edit" : "create", id: nextId, draft })) {
                  setDraft(undefined);
                  if (!event) go(communityEventPath(nextId));
                }
              }}
            >
              {scheduling ? "Save schedule" : "Save draft"}
            </Button>
            <Button variant="outline" onClick={() => setDraft(undefined)}>
              Discard
            </Button>
          </Inline>
        </Stack>
      )}
    </Drawer>
  );
  if (!id)
    return (
      <>
        <CollaborationDirectoryPage
          kind="events"
          context="Community events"
          query={query}
          onQueryChange={setQuery}
          filters={
            <Field label="Event status">
              <Select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All events</option>
                {Object.entries(statusLabels).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </Select>
            </Field>
          }
          actions={
            canManageEvents(workspace) && (
              <Button
                onClick={() => {
                  setError("");
                  setDraft(blankEvent());
                }}
              >
                Create event
              </Button>
            )
          }
          summary={[
            { label: "Published", value: String(visible.filter((row) => row.status === "published").length) },
            { label: "Completed", value: String(visible.filter((row) => row.status === "completed").length) },
          ]}
          state={{
            kind: "ready",
            rows: visible
              .filter(
                (row) =>
                  (filter === "all" || row.status === filter) &&
                  (row.title + " " + row.type).toLowerCase().includes(query.toLowerCase()),
              )
              .map((row) => ({
                id: row.id,
                title: row.title,
                href: "#" + communityEventPath(row.id),
                detail: row.type,
                person: personName(row.owner),
                date: schedule(row),
                context: row.location,
                status: status(row),
                participation: eventCounts(row).confirmed + " / " + row.capacity,
                openAllowed: true,
              })),
          }}
          onOpen={(eventId) => go(communityEventPath(eventId))}
        />
        {editor}
      </>
    );
  if (!event)
    return (
      <EventProfilePage
        selectedTab="overview"
        onTabChange={() => {}}
        state={{ kind: "restricted", message: "This event is unavailable in your current workspace." }}
      />
    );
  const counts = eventCounts(event);
  const hostSite = siteAttribution(event.publicSiteId, state.website);
  const own = event.registrations.find((row) => row.person === workspace);
  const active = own && own.status !== "cancelled";
  const back = calendarPath(event.date, event.id, scope);
  return (
    <>
      <EventProfilePage
        selectedTab={tab}
        onTabChange={setTab}
        breadcrumbs={
          <Link href={"#" + (persona === "siteHome" ? routes.events.path : routes.communityEvents.path)}>Events</Link>
        }
        state={{
          kind: "ready",
          record: {
            name: event.title,
            subtitle: event.type + " · " + schedule(event),
            date: communityDateTile(event.date),
            description: event.description,
            status: status(event),
            headerMetadata: [
              { label: "Organizer", value: personName(event.owner) },
              ...(hostSite ? [{ label: "Hosting site", value: <RecordAttribution {...hostSite} /> }] : []),
              { label: "Location", value: event.location },
            ],
            summary: owner
              ? [
                  { id: "registered", label: "Confirmed", value: String(counts.confirmed) },
                  { id: "available", label: "Available", value: String(counts.available) },
                  { id: "waitlisted", label: "Waitlisted", value: String(counts.waitlisted) },
                  { id: "present", label: "Attended", value: String(counts.present) },
                ]
              : undefined,
            facts: [
              { label: "Schedule", value: schedule(event) },
              { label: "Audience", value: event.audience === "public" ? "Public discovery" : "Community" },
              { label: "Capacity", value: String(event.capacity) },
              { label: "Available places", value: String(counts.available) },
              ...(own ? [{ label: "Your registration", value: own.status }] : []),
            ],
            hosts: {
              rows: [{ id: event.owner, name: personName(event.owner), role: "Organizer" }],
            },
            registrations: owner
              ? {
                  rows: event.registrations.map((r) => ({
                    id: r.person,
                    name: personName(r.person),
                    response: r.status,
                    attendance: r.attendance,
                  })),
                }
              : undefined,
            updates:
              event.followup && (owner || own?.attendance === "present") ? (
                <Typography as="p">{event.followup}</Typography>
              ) : undefined,
          },
        }}
        actions={
          <Inline>
            {owner && event.status === "draft" && (
              <>
                <Button variant="outline" onClick={() => setDraft(event)}>
                  Edit draft
                </Button>
                <Button
                  onClick={() => {
                    setTab("overview");
                    apply({ kind: "publish", id: event.id });
                  }}
                >
                  Publish event
                </Button>
              </>
            )}
            {canRegisterEvent(event, workspace) &&
              event.status === "published" &&
              (active ? (
                <Button variant="outline" onClick={() => apply({ kind: "withdraw", id: event.id })}>
                  Withdraw registration
                </Button>
              ) : (
                <Button onClick={() => apply({ kind: "register", id: event.id })}>
                  {counts.available ? "Register" : "Join waitlist"}
                </Button>
              ))}
            {owner && event.status === "published" && (
              <Button
                variant="outline"
                onClick={() => {
                  setError("");
                  setDraft(event);
                }}
              >
                Reschedule
              </Button>
            )}
            {owner && event.status === "published" && (
              <Button
                onClick={() => {
                  if (apply({ kind: "start", id: event.id })) setTab("delivery");
                }}
              >
                Start event
              </Button>
            )}
            {owner && event.status === "in-progress" && (
              <Button
                onClick={() => {
                  if (apply({ kind: "complete", id: event.id })) setTab("followup");
                  else setTab("delivery");
                }}
              >
                Complete event
              </Button>
            )}
            {owner && ["draft", "published"].includes(event.status) && (
              <Button
                variant="outline"
                onClick={() => {
                  setTab("overview");
                  setConfirmCancel(true);
                }}
              >
                Cancel event
              </Button>
            )}
            {event.publishedOnce && event.status !== "cancelled" && (
              <AddToCalendar
                onAdd={() => {
                  const minutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
                  downloadCalendar([
                    {
                      id: event.id,
                      date: event.date,
                      title: event.title,
                      description: event.description,
                      timeLabel: event.start + "–" + event.end,
                      startMinute: minutes(event.start),
                      endMinute: minutes(event.end),
                    },
                  ]);
                }}
              />
            )}
            {event.publishedOnce && event.audience === "public" && event.status !== "cancelled" && (
              <SharePublicProfile kind="event" title={event.title} path={publicEventPath(event.id)} />
            )}
          </Inline>
        }
        overviewContent={
          <Stack>
            {error && <Notice tone="attention">{error}</Notice>}
            {event.publishedOnce && <Link href={"#" + back}>Show in calendar</Link>}
            {active && (
              <Notice tone="info">
                {event.status === "cancelled"
                  ? "This event has been cancelled."
                  : own.status === "confirmed"
                    ? "Your place is confirmed."
                    : "You are on the waitlist. Vacancies are promoted in queue order."}
              </Notice>
            )}
            {confirmCancel && (
              <Panel
                title="Cancel this event?"
                description="The record remains in history and its calendar entry is marked cancelled."
              >
                <Inline>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      apply({ kind: "cancel", id: event.id });
                      setConfirmCancel(false);
                    }}
                  >
                    Confirm cancellation
                  </Button>
                  <Button variant="outline" onClick={() => setConfirmCancel(false)}>
                    Keep event
                  </Button>
                </Inline>
              </Panel>
            )}
          </Stack>
        }
        additionalTabs={[
          ...(owner && ["in-progress", "completed"].includes(event.status)
            ? [
                {
                  id: "delivery",
                  label: "Attendance",
                  content: (
                    <Panel title="Event check-in">
                      <Stack>
                        {error && <Notice tone="attention">{error}</Notice>}
                        {event.registrations
                          .filter((r) => r.status === "confirmed")
                          .map((r) => (
                            <Panel key={r.person} title={personName(r.person)}>
                              <Inline>
                                <Typography>{r.attendance}</Typography>
                                {event.status === "in-progress" && (
                                  <>
                                    <Button
                                      variant={r.attendance === "present" ? "outline-selected" : "outline"}
                                      onClick={() =>
                                        apply({
                                          kind: "attendance",
                                          id: event.id,
                                          person: r.person,
                                          attendance: "present",
                                        })
                                      }
                                    >
                                      Present
                                    </Button>
                                    <Button
                                      variant={r.attendance === "absent" ? "outline-selected" : "outline"}
                                      onClick={() =>
                                        apply({
                                          kind: "attendance",
                                          id: event.id,
                                          person: r.person,
                                          attendance: "absent",
                                        })
                                      }
                                    >
                                      Absent
                                    </Button>
                                  </>
                                )}
                              </Inline>
                            </Panel>
                          ))}
                      </Stack>
                    </Panel>
                  ),
                },
              ]
            : []),
          ...(event.status === "completed" && (owner || own?.attendance === "present")
            ? [
                {
                  id: "followup",
                  label: "Follow-up",
                  content: (
                    <Stack>
                      {error && <Notice tone="attention">{error}</Notice>}
                      {owner ? (
                        <Panel title="Participant follow-up">
                          <Stack>
                            <Field label="Follow-up message">
                              <Textarea
                                maxLength={2000}
                                value={followup ?? event.followup}
                                onChange={(e) => setFollowup(e.target.value)}
                              />
                            </Field>
                            <Button
                              onClick={() =>
                                apply({ kind: "followup", id: event.id, text: followup ?? event.followup })
                              }
                            >
                              Save follow-up
                            </Button>
                          </Stack>
                        </Panel>
                      ) : (
                        <Panel title="Your feedback">
                          <Stack>
                            <Typography as="p">{event.followup || "No follow-up message yet."}</Typography>
                            <Field label="Feedback">
                              <Textarea
                                maxLength={1000}
                                value={feedback ?? own?.feedback ?? ""}
                                onChange={(e) => setFeedback(e.target.value)}
                              />
                            </Field>
                            <Button
                              onClick={() =>
                                apply({ kind: "feedback", id: event.id, text: feedback ?? own?.feedback ?? "" })
                              }
                            >
                              Save feedback
                            </Button>
                          </Stack>
                        </Panel>
                      )}
                    </Stack>
                  ),
                },
              ]
            : []),
          ...(owner
            ? [
                {
                  id: "reporting",
                  label: "Reporting",
                  content: (
                    <Panel title="Event outcomes">
                      <RecordFacts
                        items={[
                          { label: "Confirmed registrations", value: String(counts.confirmed) },
                          { label: "Waitlisted", value: String(counts.waitlisted) },
                          { label: "Attendance", value: counts.present + " / " + counts.confirmed },
                          { label: "Feedback responses", value: String(counts.feedback) },
                        ]}
                      />
                    </Panel>
                  ),
                },
              ]
            : []),
        ]}
      />
      {editor}
    </>
  );
}
