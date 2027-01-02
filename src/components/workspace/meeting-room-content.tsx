import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Circle,
  Hand,
  LayoutGrid,
  Mic,
  MicOff,
  PhoneOff,
  ScreenShare,
  ScreenShareOff,
  SmilePlus,
  UserRound,
  Users,
  Video,
  VideoOff,
  X,
} from "lucide-react";
import { Button } from "../ui/button";
import { Select } from "../ui/select";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import type { PageFrameOptions } from "./page-frame";
import { PageSection } from "./page-section";
import { Avatar } from "./workspace-panel";
import { cn } from "../../lib/utils";

// Loaded when somebody opens a meeting, apart from the pages that lead to one.

/** One person in a meeting. The caller supplies their live picture and shared screen. */
export type MeetingRoomPerson = {
  id: string;
  name: string;
  /** The viewer's own place in the meeting. */
  self?: boolean;
  /** What they do in the meeting, such as Organizer. */
  role?: string;
  microphoneOn: boolean;
  speaking?: boolean;
  handRaised?: boolean;
  /** A reaction they just sent, shown on their picture. The caller removes it after a few seconds. */
  reaction?: string;
  /** Their live picture; without one their initials are shown. */
  camera?: ReactNode;
  /** The screen they are sharing. */
  screen?: ReactNode;
};

/** A microphone or camera to choose before joining. */
export type MeetingRoomDevice = { id: string; label: string };

/** One of the viewer's own controls. Omit a control they may not use. */
export type MeetingRoomControl = { on: boolean; onChange: (on: boolean) => void; pending?: boolean };

export type MeetingRoomControls = {
  /** Raise or lower the viewer's hand. */
  hand?: MeetingRoomControl;
  microphone?: MeetingRoomControl;
  camera?: MeetingRoomControl;
  screen?: MeetingRoomControl;
  /** Sends a reaction everyone sees for a moment. */
  onReact?: (reaction: string) => void;
  /** For those who may record: how to start, by choice, and stop. */
  recording?: {
    on: boolean;
    start: readonly { label: string; onSelect: () => void }[];
    onStop: () => void;
    pending?: boolean;
  };
};

/** Another side panel opened from the controls, such as messages or a class's activities. */
export type MeetingRoomPanel = { id: string; label: string; icon: ReactNode; badge?: number; content: ReactNode };

const reactionChoices = [
  ["👍", "Thumbs up"],
  ["👏", "Clap"],
  ["❤️", "Heart"],
  ["😂", "Laugh"],
  ["🎉", "Celebrate"],
  ["😮", "Surprised"],
] as const;

/** What everyone looks at together instead of a shared screen, such as a class activity. */
export type MeetingRoomContent = { label: string; content: ReactNode };

/**
 * Covers the whole window, above the application. Everything behind it is inert while it is open,
 * and focus returns to where it was.
 */
function FullWindow({
  title,
  id,
  className,
  children,
}: {
  title: string;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const own = ref.current;
    if (!own) return;
    const body = own.ownerDocument.body;
    const previous = own.ownerDocument.activeElement;
    const behind = [...body.children].filter((element) => element !== own && !element.hasAttribute("inert"));
    for (const element of behind) element.setAttribute("inert", "");
    own.focus({ preventScroll: true });
    return () => {
      for (const element of behind) element.removeAttribute("inert");
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  // A meeting opens in the browser; there is nothing to send from a server.
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      id={id}
      tabIndex={-1}
      data-theme="dark"
      aria-label={title}
      className={cn("fixed inset-0 z-50 flex flex-col bg-background text-foreground outline-none", className)}
    >
      {children}
    </div>,
    document.body,
  );
}

function ControlButton({
  icon,
  label,
  short,
  pressed,
  tone = "plain",
  ...props
}: {
  icon: ReactNode;
  label: string;
  /** The word under the icon on wide screens. */
  short: string;
  pressed?: boolean;
  tone?: "plain" | "off" | "on" | "leave";
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      {...(pressed === undefined ? {} : { "aria-pressed": pressed })}
      {...props}
      className={cn(
        "flex h-12 min-w-12 flex-col items-center justify-center gap-1 px-2 v7-focus-boundary transition-colors disabled:opacity-60 md:h-14 md:min-w-[4.75rem] [&_svg]:size-[var(--icon-size-emphasis)]",
        tone === "plain" && "bg-muted text-foreground hover:bg-border",
        tone === "off" && "bg-status-danger-background text-status-danger-foreground hover:bg-border",
        tone === "on" && "bg-primary text-primary-foreground hover:bg-primary-hover",
        tone === "leave" && "bg-destructive text-destructive-foreground hover:bg-destructive-hover",
      )}
    >
      {icon}
      <Typography as="span" variant="caption" tone="inherit" className="hidden md:block">
        {short}
      </Typography>
    </button>
  );
}

function PersonTile({
  person,
  style,
  className,
}: {
  person: MeetingRoomPerson;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <li
      style={style}
      className={cn(
        "relative min-h-0 min-w-0 overflow-hidden bg-card",
        person.speaking &&
          "after:pointer-events-none after:absolute after:inset-0 after:border-4 after:border-status-success-accent",
        className,
      )}
    >
      <div data-live-picture={person.self ? "self" : ""} className="absolute inset-0 flex items-center justify-center">
        {person.camera ?? <Avatar name={person.name} size="profile" />}
      </div>
      {person.reaction && (
        <span aria-hidden="true" className="absolute right-2 top-2 bg-background/80 px-2 py-1">
          <Typography as="span" variant="section">
            {person.reaction}
          </Typography>
        </span>
      )}
      <div className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1 bg-background/80 px-2 py-1 text-foreground [&_svg]:size-[var(--icon-size-compact)] [&_svg]:shrink-0">
        {person.handRaised && <Hand role="img" aria-label="Hand raised" className="text-status-warning-foreground" />}
        {!person.microphoneOn && <MicOff role="img" aria-label="Muted" className="text-status-danger-foreground" />}
        <Typography as="span" variant="caption" tone="inherit" className="truncate">
          {person.self ? `${person.name} (you)` : person.name}
        </Typography>
      </div>
    </li>
  );
}

/** Columns for a number of people: one or two across on a phone, up to four on a wide screen. */
function grid(count: number) {
  const wide = count <= 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;
  const narrow = count <= 3 ? 1 : 2;
  return {
    "--wide": wide,
    "--wide-rows": Math.ceil(count / wide),
    "--narrow": narrow,
    "--narrow-rows": Math.ceil(count / narrow),
  } as CSSProperties;
}

function PeopleStrip({ people }: { people: MeetingRoomPerson[] }) {
  return (
    <div
      role="region"
      aria-label="Everyone in the meeting"
      className="shrink-0 overflow-auto lg:w-56 v7-focus-boundary"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard access to the scrolling pictures
      tabIndex={0}
    >
      <ul className="flex gap-2 lg:flex-col">
        {people.map((person) => (
          <PersonTile key={person.id} person={person} className="aspect-video w-36 shrink-0 lg:w-full" />
        ))}
      </ul>
    </div>
  );
}

function Stage({
  people,
  showGrid,
  content,
}: {
  people: MeetingRoomPerson[];
  showGrid: boolean;
  content?: MeetingRoomContent;
}) {
  if (content && !showGrid) {
    return (
      <div className="flex min-h-0 flex-1 flex-col-reverse gap-2 p-2 lg:flex-row">
        <section aria-label={content.label} className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-card p-4 md:p-8">
          {content.content}
        </section>
        {people.length > 0 && <PeopleStrip people={people} />}
      </div>
    );
  }
  const sharing = people.find((person) => person.screen);
  if (sharing && !showGrid) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2 lg:flex-row">
        <figure className="relative flex min-h-0 min-w-0 flex-1 items-center justify-center bg-card [&>img]:max-h-full [&>svg]:max-h-full [&>svg]:max-w-full [&>video]:size-full">
          {sharing.screen}
          <figcaption className="absolute left-2 top-2 bg-background/80 px-2 py-1">
            <Typography as="span" variant="caption">
              {sharing.self ? "You are sharing your screen" : `${sharing.name} is sharing their screen`}
            </Typography>
          </figcaption>
        </figure>
        <PeopleStrip people={people} />
      </div>
    );
  }
  return (
    <div className="min-h-0 flex-1 p-2 [container-type:size]">
      <ul
        style={grid(people.length)}
        className="grid h-full [grid-auto-rows:minmax(0,1fr)] grid-cols-[repeat(var(--narrow),minmax(0,1fr))] gap-2 md:flex md:flex-wrap md:[align-content:center] md:justify-center"
      >
        {people.map((person) => (
          <PersonTile
            key={person.id}
            person={person}
            className="md:aspect-video md:w-[min(calc((100cqw-(var(--wide)-1)*0.5rem)/var(--wide)),calc((100cqh-(var(--wide-rows)-1)*0.5rem)/var(--wide-rows)*16/9))]"
          />
        ))}
      </ul>
    </div>
  );
}

/**
 * A full-screen live meeting: everyone's picture, a shared screen, the people in it and the viewer's controls.
 * The caller owns the connection, who may join and the media; nothing here records attendance.
 */
export function MeetingRoom({
  title,
  people,
  controls,
  elapsed,
  recording = false,
  reconnecting = false,
  notice,
  waiting,
  onLeave,
  initialPeopleOpen = false,
  content,
  panels = [],
  initialPanel,
  note,
  leaveLabel = "Leave meeting",
  frameId,
}: PageFrameOptions & {
  title: string;
  people: MeetingRoomPerson[];
  controls: MeetingRoomControls;
  /** How long the meeting has run, already formatted. */
  elapsed?: string;
  /** The meeting is being recorded; everyone is told. */
  recording?: boolean;
  reconnecting?: boolean;
  notice?: ReactNode;
  /** People asking to come in, for an organizer. */
  waiting?: { people: { id: string; name: string }[]; onAdmit: (id: string) => void; onDeny: (id: string) => void };
  onLeave: () => void;
  initialPeopleOpen?: boolean;
  content?: MeetingRoomContent;
  panels?: readonly MeetingRoomPanel[];
  /** The panel open at first. */
  initialPanel?: string;
  /** Where the viewer is or what this is part of, such as "In Harbor Hall". */
  note?: string;
  leaveLabel?: string;
}) {
  const [side, setSide] = useState<string | null>(initialPanel ?? (initialPeopleOpen ? "people" : null));
  const panel = panels.find((item) => item.id === side);
  const peopleOpen = side === "people";
  const setPeopleOpen = (open: boolean) => setSide(open ? "people" : null);
  const [showGrid, setShowGrid] = useState(false);
  const [reacting, setReacting] = useState(false);
  const sharing = Boolean(content && people.length) || people.some((person) => person.screen);
  const { microphone, camera, screen, hand, onReact, recording: record } = controls;
  // With more tools than a phone has room for, People moves to the top there.
  const crowded = panels.length > 0;
  const waitingCount = waiting?.people.length ?? 0;
  return (
    <FullWindow title={title} id={frameId}>
      <header className="flex min-h-12 items-center gap-3 border-b border-border px-3 py-2">
        <div className="min-w-0 flex-1">
          <Typography as="h1" variant="subheading" className="truncate">
            {title}
          </Typography>
          {note && (
            <Typography variant="caption" tone="muted" className="truncate">
              {note}
            </Typography>
          )}
        </div>
        {recording && (
          <span className="flex items-center gap-1 text-status-danger-foreground [&_svg]:size-3">
            <Circle aria-hidden="true" fill="currentColor" />
            <Typography as="span" variant="caption" tone="inherit" className="sr-only md:not-sr-only">
              Recording
            </Typography>
          </span>
        )}
        {reconnecting && (
          <Typography as="span" role="status" variant="caption" className="text-status-warning-foreground">
            Reconnecting…
          </Typography>
        )}
        {elapsed && (
          <Typography as="span" variant="caption" tone="muted">
            {elapsed}
          </Typography>
        )}
        {sharing && (
          <Button variant="ghost" size="sm" onClick={() => setShowGrid(!showGrid)}>
            <LayoutGrid aria-hidden="true" />
            <span className="sr-only md:not-sr-only">
              {showGrid ? (content ? "Show activity" : "Show screen") : "Show people"}
            </span>
          </Button>
        )}
        {crowded && people.length > 0 && (
          <span className="md:hidden">
            <Button variant="ghost" size="sm" onClick={() => setPeopleOpen(!peopleOpen)}>
              <Users aria-hidden="true" />
              <span className="sr-only">People</span>
              {people.length}
            </Button>
          </span>
        )}
      </header>
      {notice && <div className="p-2">{notice}</div>}
      <div className="relative flex min-h-0 flex-1">
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <Stage people={people} showGrid={showGrid} {...(content ? { content } : {})} />
          <div role="status" className="sr-only">
            {people
              .filter((person) => person.reaction)
              .map((person) => `${person.name} ${person.reaction}`)
              .join(", ")}
          </div>
        </div>
        {peopleOpen && (
          <aside
            aria-label="People"
            className="absolute inset-0 flex flex-col bg-card md:static md:w-80 md:border-l md:border-border"
          >
            <Inline justify="between" className="py-2 pl-4 pr-2">
              <Typography as="h2" variant="subheading">
                People ({people.length})
              </Typography>
              <Button variant="ghost" size="icon" aria-label="Close people" onClick={() => setPeopleOpen(false)}>
                <X aria-hidden="true" />
              </Button>
            </Inline>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {waiting && waitingCount > 0 && (
                <PageSection
                  title="Waiting to come in"
                  headingLevel="h3"
                  gap="compact"
                  className="border-y border-border bg-muted p-4"
                >
                  <ul>
                    {waiting.people.map((person) => (
                      <li key={person.id} className="flex items-center gap-2 py-1">
                        <Typography as="span" className="min-w-0 flex-1 truncate">
                          {person.name}
                        </Typography>
                        <Button variant="ghost" size="sm" onClick={() => waiting.onDeny(person.id)}>
                          Deny
                        </Button>
                        <Button size="sm" onClick={() => waiting.onAdmit(person.id)}>
                          Admit
                        </Button>
                      </li>
                    ))}
                  </ul>
                </PageSection>
              )}
              <ul>
                {people.map((person) => (
                  <li
                    key={person.id}
                    className="flex items-center gap-3 px-4 py-2 [&_svg]:size-[var(--icon-size-standard)]"
                  >
                    <Avatar name={person.name} size="compact" />
                    <span className="min-w-0 flex-1">
                      <Typography as="span" className="block truncate">
                        {person.self ? `${person.name} (you)` : person.name}
                      </Typography>
                      {person.role && (
                        <Typography as="span" variant="caption" tone="muted" className="block">
                          {person.role}
                        </Typography>
                      )}
                    </span>
                    {person.handRaised && (
                      <Hand role="img" aria-label="Hand raised" className="text-status-warning-foreground" />
                    )}
                    {person.screen && <ScreenShare role="img" aria-label="Sharing their screen" />}
                    {person.microphoneOn ? (
                      <Mic role="img" aria-label="Microphone on" />
                    ) : (
                      <MicOff role="img" aria-label="Muted" className="text-status-danger-foreground" />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
        {panel && (
          <aside
            aria-label={panel.label}
            className="absolute inset-0 flex flex-col bg-card md:static md:w-96 md:border-l md:border-border"
          >
            <Inline justify="between" className="py-2 pl-4 pr-2">
              <Typography as="h2" variant="subheading">
                {panel.label}
              </Typography>
              <Button variant="ghost" size="icon" aria-label={`Close ${panel.label}`} onClick={() => setSide(null)}>
                <X aria-hidden="true" />
              </Button>
            </Inline>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-4">{panel.content}</div>
          </aside>
        )}
        {side === "record" && record && !record.on && (
          <aside
            aria-label="Record"
            className="absolute inset-0 flex flex-col gap-3 bg-card p-4 md:static md:w-80 md:border-l md:border-border"
          >
            <Inline justify="between" className="-mr-2 -mt-2">
              <Typography as="h2" variant="subheading">
                Record
              </Typography>
              <Button variant="ghost" size="icon" aria-label="Close recording choices" onClick={() => setSide(null)}>
                <X aria-hidden="true" />
              </Button>
            </Inline>
            <Typography>Everyone in the meeting is told it is being recorded.</Typography>
            {record.start.map((choice) => (
              <Button
                key={choice.label}
                variant="outline"
                disabled={record.pending ?? false}
                onClick={() => {
                  choice.onSelect();
                  setSide(null);
                }}
              >
                {choice.label}
              </Button>
            ))}
          </aside>
        )}
      </div>
      {reacting && onReact && (
        <div
          role="group"
          aria-label="Reactions to send"
          className="flex flex-wrap items-center justify-center gap-1 border-t border-border bg-card p-2"
        >
          {reactionChoices.map(([reaction, name]) => (
            <Button key={name} variant="ghost" size="icon" aria-label={name} onClick={() => onReact(reaction)}>
              <Typography as="span" variant="section" tone="inherit">
                {reaction}
              </Typography>
            </Button>
          ))}
          {hand && (
            <span className="md:hidden">
              <Button
                variant={hand.on ? "default" : "outline"}
                size="sm"
                disabled={hand.pending ?? false}
                onClick={() => hand.onChange(!hand.on)}
              >
                <Hand aria-hidden="true" />
                {hand.on ? "Lower hand" : "Raise hand"}
              </Button>
            </span>
          )}
        </div>
      )}
      <footer className="flex items-center justify-center gap-2 border-t border-border p-2 md:gap-3">
        {microphone && (
          <ControlButton
            icon={microphone.on ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
            label={microphone.on ? "Mute microphone" : "Unmute microphone"}
            short={microphone.on ? "Mute" : "Unmute"}
            tone={microphone.on ? "plain" : "off"}
            disabled={microphone.pending ?? false}
            onClick={() => microphone.onChange(!microphone.on)}
          />
        )}
        {camera && (
          <ControlButton
            icon={camera.on ? <Video aria-hidden="true" /> : <VideoOff aria-hidden="true" />}
            label={camera.on ? "Stop video" : "Start video"}
            short={camera.on ? "Stop video" : "Start video"}
            tone={camera.on ? "plain" : "off"}
            disabled={camera.pending ?? false}
            onClick={() => camera.onChange(!camera.on)}
          />
        )}
        {screen && (
          <ControlButton
            icon={screen.on ? <ScreenShareOff aria-hidden="true" /> : <ScreenShare aria-hidden="true" />}
            label={screen.on ? "Stop sharing screen" : "Share screen"}
            short={screen.on ? "Stop sharing" : "Share"}
            tone={screen.on ? "on" : "plain"}
            disabled={screen.pending ?? false}
            onClick={() => screen.onChange(!screen.on)}
          />
        )}
        {hand && (
          // A phone has no room for both; there the hand is with the reactions.
          <span className={cn(onReact && "hidden md:block")}>
            <ControlButton
              icon={<Hand aria-hidden="true" />}
              label={hand.on ? "Lower hand" : "Raise hand"}
              short={hand.on ? "Lower hand" : "Raise hand"}
              tone={hand.on ? "on" : "plain"}
              disabled={hand.pending ?? false}
              onClick={() => hand.onChange(!hand.on)}
            />
          </span>
        )}
        {onReact && (
          <span>
            <ControlButton
              icon={<SmilePlus aria-hidden="true" />}
              label="React"
              short="React"
              pressed={reacting}
              tone={reacting ? "on" : "plain"}
              onClick={() => setReacting(!reacting)}
            />
          </span>
        )}
        {panels.map((item) => (
          <span key={item.id} className="relative">
            <ControlButton
              icon={item.icon}
              label={item.badge ? `${item.label}, ${item.badge} new` : item.label}
              short={item.label}
              pressed={side === item.id}
              tone={side === item.id ? "on" : "plain"}
              onClick={() => setSide(side === item.id ? null : item.id)}
            />
            {item.badge ? (
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 min-w-5 bg-destructive px-1 text-center text-destructive-foreground"
              >
                <Typography as="span" variant="caption" tone="inherit">
                  {item.badge}
                </Typography>
              </span>
            ) : null}
          </span>
        ))}
        <span className={cn("relative", crowded && "hidden md:block", people.length === 0 && "md:hidden")}>
          <ControlButton
            icon={<Users aria-hidden="true" />}
            label={waitingCount ? `People, ${waitingCount} waiting` : "People"}
            short="People"
            pressed={peopleOpen}
            tone={peopleOpen ? "on" : "plain"}
            onClick={() => setPeopleOpen(!peopleOpen)}
          />
          <span
            aria-hidden="true"
            className={cn(
              "absolute -right-1 -top-1 min-w-5 px-1 text-center",
              waitingCount ? "bg-destructive text-destructive-foreground" : "bg-border text-foreground",
            )}
          >
            <Typography as="span" variant="caption" tone="inherit">
              {waitingCount || people.length}
            </Typography>
          </span>
        </span>
        {record && (
          <ControlButton
            icon={<Circle aria-hidden="true" {...(record.on ? { fill: "currentColor" } : {})} />}
            label={record.on ? "Stop recording" : "Record"}
            short={record.on ? "Stop recording" : "Record"}
            tone={record.on ? "off" : "plain"}
            disabled={record.pending ?? false}
            {...(record.on || record.start.length === 1 ? {} : { pressed: side === "record" })}
            onClick={() => {
              if (record.on) record.onStop();
              else if (record.start.length === 1) record.start[0]?.onSelect();
              else setSide(side === "record" ? null : "record");
            }}
          />
        )}
        <ControlButton
          icon={<PhoneOff aria-hidden="true" />}
          label={leaveLabel}
          short="Leave"
          tone="leave"
          onClick={onLeave}
        />
      </footer>
    </FullWindow>
  );
}

/**
 * The screen at the front of a room: what the class is looking at, the teacher and the people online.
 * It has no controls; the teacher decides what it shows.
 */
export function ClassroomScreen({
  title,
  place,
  people,
  content,
  join,
  actions,
  frameId,
}: PageFrameOptions & {
  title: string;
  place?: string;
  /** What a browser needs somebody to press, such as Full screen. Remove it once pressed. */
  actions?: ReactNode;
  /** The teacher first, then the people online. People in the room are not pictured. */
  people: MeetingRoomPerson[];
  content: MeetingRoomContent;
  /** How people in the room open the class on their own phone. */
  join?: ReactNode;
}) {
  return (
    <FullWindow
      title={title}
      id={frameId}
      className="min-[1200px]:[zoom:1.06] min-[1500px]:[zoom:1.28] min-[1800px]:[zoom:1.6]"
    >
      <header className="flex items-center justify-between gap-6 border-b border-border px-6 py-3">
        <Typography as="h1" variant="section">
          {title}
        </Typography>
        <Inline gap="standard">
          {place && <Typography tone="muted">{place}</Typography>}
          {actions}
        </Inline>
      </header>
      <div className="flex min-h-0 flex-1 gap-4 p-4">
        <section aria-label={content.label} className="min-h-0 min-w-0 flex-1 overflow-hidden bg-card p-8">
          {content.content}
        </section>
        <div className="flex w-1/4 flex-col gap-4">
          <div className="min-h-0 overflow-hidden">
            <ul className="grid grid-cols-2 gap-2">
              {people.map((person, index) => (
                <PersonTile
                  key={person.id}
                  person={person}
                  className={cn("aspect-video", index === 0 && "col-span-2")}
                />
              ))}
            </ul>
          </div>
          {join && <div className="mt-auto bg-card p-4">{join}</div>}
        </div>
      </div>
    </FullWindow>
  );
}

/** Before joining: see yourself, choose the microphone and camera, and see who is already there. */
export function MeetingRoomPreview({
  title,
  when,
  name,
  preview,
  controls,
  microphones = [],
  cameras = [],
  microphoneId,
  cameraId,
  onMicrophoneChange,
  onCameraChange,
  peopleText,
  joining = false,
  notice,
  onJoin,
  onBack,
  frameId,
}: PageFrameOptions & {
  title: string;
  when?: string;
  name: string;
  /** The viewer's own picture while their camera is on. */
  preview?: ReactNode;
  controls: Pick<MeetingRoomControls, "microphone" | "camera">;
  microphones?: MeetingRoomDevice[];
  cameras?: MeetingRoomDevice[];
  microphoneId?: string;
  cameraId?: string;
  onMicrophoneChange?: (id: string) => void;
  onCameraChange?: (id: string) => void;
  /** Who is already in the meeting, in words. */
  peopleText?: string;
  joining?: boolean;
  notice?: ReactNode;
  onJoin: () => void;
  onBack: () => void;
}) {
  const { microphone, camera } = controls;
  return (
    <FullWindow title={title} id={frameId} className="overflow-y-auto">
      <div className="flex justify-end p-2">
        <Button variant="ghost" onClick={onBack}>
          <X aria-hidden="true" />
          Close
        </Button>
      </div>
      <div className="m-auto grid w-full max-w-5xl items-center gap-6 p-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10">
        <div className="relative aspect-video w-full overflow-hidden bg-card">
          <div data-live-picture="self" className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            {preview ?? (
              <>
                <Avatar name={name} size="profile" />
                <Typography variant="caption" tone="muted">
                  Your camera is off
                </Typography>
              </>
            )}
          </div>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-3">
            {microphone && (
              <ControlButton
                icon={microphone.on ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
                label={microphone.on ? "Mute microphone" : "Unmute microphone"}
                short={microphone.on ? "Mute" : "Unmute"}
                tone={microphone.on ? "plain" : "off"}
                disabled={microphone.pending ?? false}
                onClick={() => microphone.onChange(!microphone.on)}
              />
            )}
            {camera && (
              <ControlButton
                icon={camera.on ? <Video aria-hidden="true" /> : <VideoOff aria-hidden="true" />}
                label={camera.on ? "Stop video" : "Start video"}
                short={camera.on ? "Stop video" : "Start video"}
                tone={camera.on ? "plain" : "off"}
                disabled={camera.pending ?? false}
                onClick={() => camera.onChange(!camera.on)}
              />
            )}
          </div>
        </div>
        <div className="grid gap-4">
          <div className="grid gap-1">
            <Typography as="h1" variant="section">
              {title}
            </Typography>
            {when && <Typography tone="muted">{when}</Typography>}
            {peopleText && (
              <span className="flex items-center gap-2 [&_svg]:size-[var(--icon-size-standard)]">
                <UserRound aria-hidden="true" />
                <Typography as="span">{peopleText}</Typography>
              </span>
            )}
          </div>
          {microphone && microphones.length > 0 && (
            <label className="grid gap-1">
              <Typography as="span" variant="label">
                Microphone
              </Typography>
              <Select value={microphoneId} onChange={(event) => onMicrophoneChange?.(event.target.value)}>
                {microphones.map((device) => (
                  <option key={device.id} value={device.id}>
                    {device.label}
                  </option>
                ))}
              </Select>
            </label>
          )}
          {camera && cameras.length > 0 && (
            <label className="grid gap-1">
              <Typography as="span" variant="label">
                Camera
              </Typography>
              <Select value={cameraId} onChange={(event) => onCameraChange?.(event.target.value)}>
                {cameras.map((device) => (
                  <option key={device.id} value={device.id}>
                    {device.label}
                  </option>
                ))}
              </Select>
            </label>
          )}
          {notice}
          <Button size="lg" loading={joining} onClick={onJoin}>
            Join now
          </Button>
        </div>
      </div>
    </FullWindow>
  );
}
