import { useState, type ReactNode } from "react";
import {
  Avatar,
  Button,
  Field,
  Grid,
  Inline,
  Input,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordLayout,
  Stack,
  StatusBadge,
  Surface,
  Typography,
} from "@becomuna/brentwood";

type Participant = { id: string; name: string; detail: string };
const participants: Participant[] = [
  { id: "teacher", name: "Instructor", detail: "Host · Remote" },
  { id: "maya", name: "Maya Bennett", detail: "Learner · Remote" },
  { id: "james", name: "James Wilson", detail: "Learner · Community learning center" },
  { id: "patricia", name: "Patricia Reed", detail: "Learner · Remote" },
];
type Message = { id: number; author: string; body: string };

/** Reference-only composition. No media capture, network transport, permission or attendance inference. */
export function VirtualMeeting({
  title,
  host,
  name,
  onReturn,
  classroomConnect,
  renderClassroom,
}: {
  title: string;
  host: boolean;
  name: string;
  onReturn: () => void;
  classroomConnect?: ReactNode;
  renderClassroom?: (stage: ReactNode, tools: ReactNode) => ReactNode;
}) {
  const [phase, setPhase] = useState<"lobby" | "joined" | "left" | "ended">("lobby");
  const [mic, setMic] = useState(false);
  const [camera, setCamera] = useState(false);
  const [hand, setHand] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [view, setView] = useState<"gallery" | "speaker">("gallery");
  const [side, setSide] = useState<"people" | "chat" | "classroom" | null>(null);
  const [admitted, setAdmitted] = useState(false);
  const [muted, setMuted] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, author: "Maya Bennett", body: "Good morning! Ready for today's session." },
  ]);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [reaction, setReaction] = useState("");
  const roster = [
    { id: "self", name, detail: host ? "You · Host" : "You · Participant" },
    ...participants.filter((p) => !host || p.id !== "teacher"),
    ...(admitted ? [{ id: "guest", name: "Jordan Lee", detail: "Learner · Remote" }] : []),
  ];
  function leave(end = false) {
    setMic(false);
    setCamera(false);
    setHand(false);
    setSharing(false);
    setConfirmEnd(false);
    setPhase(end ? "ended" : "left");
    setSide(null);
  }
  function send() {
    if (!draft.trim()) return;
    setMessages((previous) => [...previous, { id: previous.length + 1, author: name, body: draft.trim() }]);
    setDraft("");
  }
  const mediaControls = (
    <Inline>
      <Button variant={mic ? "outline-selected" : "outline"} aria-pressed={mic} onClick={() => setMic(!mic)}>
        Microphone {mic ? "on" : "off"}
      </Button>
      <Button
        variant={camera ? "outline-selected" : "outline"}
        aria-pressed={camera}
        onClick={() => setCamera(!camera)}
      >
        Camera {camera ? "on" : "off"}
      </Button>
    </Inline>
  );
  function tile(p: Participant) {
    return (
      <Surface key={p.id} tone="subtle" padding="relaxed">
        <Stack align="center" gap="compact">
          <Avatar name={p.name} size="profile" />
          <Typography as="p" variant="subheading">
            {p.name}
          </Typography>
          <Typography as="p" variant="caption" tone="muted">
            {p.detail}
          </Typography>
          <StatusBadge tone="neutral">
            {p.id === "self"
              ? mic
                ? "Microphone on"
                : "Muted"
              : muted.includes(p.id)
                ? "Muted by host"
                : "Camera placeholder"}
          </StatusBadge>
          {p.id === "self" && hand && <StatusBadge tone="info">Hand raised</StatusBadge>}
        </Stack>
      </Surface>
    );
  }
  const sidePanel =
    phase === "joined" ? (
      <Stack>
        {side === "people" && (
          <Panel title="Participants">
            <Stack>
              {host && !admitted && (
                <Surface tone="subtle" padding="standard">
                  <Inline justify="between">
                    <Typography as="p">Jordan Lee · Waiting in lobby</Typography>
                    <Button onClick={() => setAdmitted(true)}>Admit Jordan</Button>
                  </Inline>
                </Surface>
              )}
              {roster.map((p) => (
                <Inline key={p.id} justify="between">
                  <Inline>
                    <Avatar name={p.name} />
                    <Stack gap="none">
                      <Typography as="p">{p.name}</Typography>
                      <Typography as="p" variant="caption" tone="muted">
                        {p.detail}
                        {muted.includes(p.id) ? " · Muted by host" : ""}
                      </Typography>
                    </Stack>
                  </Inline>
                  {host && p.id !== "self" && !muted.includes(p.id) && (
                    <Button variant="outline" onClick={() => setMuted((previous) => [...previous, p.id])}>
                      Mute {p.name}
                    </Button>
                  )}
                </Inline>
              ))}
            </Stack>
          </Panel>
        )}
        {classroomConnect && side === "classroom" && (
          <Panel
            title="Classroom Connect"
            description="Use the same pairing, instructional questions and participation evidence as the classroom experience."
          >
            {classroomConnect}
          </Panel>
        )}
        {side === "chat" && (
          <Panel title="Class chat" description="Local messages for this simulated meeting.">
            <Stack>
              <Stack role="log" aria-label="Meeting messages">
                {messages.map((message) => (
                  <Surface key={message.id} tone="subtle" padding="compact">
                    <Stack gap="compact">
                      <Typography as="p" variant="caption" tone="muted">
                        {message.author}
                      </Typography>
                      <Typography as="p">{message.body}</Typography>
                    </Stack>
                  </Surface>
                ))}
              </Stack>
              <Field label="Message">
                <Input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      send();
                    }
                  }}
                  maxLength={1000}
                />
              </Field>
              <Inline>
                <Button disabled={!draft.trim()} onClick={send}>
                  Send message
                </Button>
              </Inline>
            </Stack>
          </Panel>
        )}
        {side === null && (
          <Panel title="Meeting tools">
            <Button variant="outline" onClick={() => setSide("chat")}>
              Open class chat
            </Button>
          </Panel>
        )}
      </Stack>
    ) : (
      <Panel title="Before you join">
        <Stack>
          <Typography as="p">Set your microphone and camera preferences, then join the simulated session.</Typography>
          <Button variant="ghost" onClick={onReturn}>
            Return to workspace
          </Button>
        </Stack>
      </Panel>
    );
  const stage = (
    <Stack>
      <Notice tone="info">
        Simulation only. Controls change this local demonstration; no device access, recording, actual attendance, or
        messages to real people.
      </Notice>
      {phase === "lobby" ? (
        <Panel title="Get ready to join" description="Choose your simulated microphone and camera settings.">
          <Stack>
            <Surface tone="subtle" padding="relaxed">
              <Stack align="center">
                <Avatar name={name} size="profile" />
                <Typography as="p">{camera ? "Camera preview placeholder" : "Camera off"}</Typography>
              </Stack>
            </Surface>
            {mediaControls}
            <Inline>
              <Button
                onClick={() => {
                  setSide("chat");
                  setPhase("joined");
                }}
              >
                {host ? "Start meeting" : "Join meeting"}
              </Button>
              <Button variant="outline" onClick={onReturn}>
                Cancel
              </Button>
            </Inline>
          </Stack>
        </Panel>
      ) : phase === "joined" ? (
        <Stack>
          <Inline justify="between">
            <StatusBadge tone="success">Simulated meeting active</StatusBadge>
            <Typography as="p" variant="caption">
              {roster.length} participants
            </Typography>
          </Inline>
          <Inline>
            <Button
              variant={view === "gallery" ? "outline-selected" : "outline"}
              aria-pressed={view === "gallery"}
              onClick={() => setView("gallery")}
            >
              Gallery
            </Button>
            <Button
              variant={view === "speaker" ? "outline-selected" : "outline"}
              aria-pressed={view === "speaker"}
              onClick={() => setView("speaker")}
            >
              Speaker
            </Button>
          </Inline>
          {sharing ? (
            <Panel title="You are sharing a screen (simulated)">
              <Surface tone="subtle" padding="relaxed">
                <Typography as="p">Shared content preview placeholder. No screen is being captured.</Typography>
              </Surface>
            </Panel>
          ) : view === "speaker" ? (
            tile(roster[host ? 0 : 1]!)
          ) : (
            <Grid columns={2}>{roster.map(tile)}</Grid>
          )}
          <Panel title="Meeting controls">
            <Stack>
              {mediaControls}
              <Inline>
                <Button variant="outline" aria-pressed={sharing} onClick={() => setSharing(!sharing)}>
                  {sharing ? "Stop sharing" : "Share screen"}
                </Button>
                <Button variant="outline" aria-pressed={hand} onClick={() => setHand(!hand)}>
                  {hand ? "Lower hand" : "Raise hand"}
                </Button>
                <Button
                  variant="outline"
                  aria-pressed={reaction === "Applause"}
                  onClick={() => setReaction(reaction ? "" : "Applause")}
                >
                  Applause
                </Button>
                <Button
                  variant="outline"
                  aria-pressed={side === "people"}
                  onClick={() => setSide(side === "people" ? null : "people")}
                >
                  People
                </Button>
                <Button
                  variant="outline"
                  aria-pressed={side === "chat"}
                  onClick={() => setSide(side === "chat" ? null : "chat")}
                >
                  Chat
                </Button>
                {classroomConnect && (
                  <Button
                    variant="outline"
                    aria-pressed={side === "classroom"}
                    onClick={() => setSide(side === "classroom" ? null : "classroom")}
                  >
                    Classroom Connect
                  </Button>
                )}
                <Button variant="destructive" onClick={() => leave()}>
                  Leave meeting
                </Button>
                {host && (
                  <Button variant="outline" onClick={() => setConfirmEnd(true)}>
                    End meeting
                  </Button>
                )}
              </Inline>
              {reaction && (
                <Typography as="p" role="status">
                  Reaction: {reaction}
                </Typography>
              )}
              {confirmEnd && host && (
                <Notice tone="attention">
                  <Stack>
                    <Typography as="p">End the simulated meeting for everyone?</Typography>
                    <Inline>
                      <Button variant="destructive" onClick={() => leave(true)}>
                        End for everyone
                      </Button>
                      <Button variant="outline" onClick={() => setConfirmEnd(false)}>
                        Cancel
                      </Button>
                    </Inline>
                  </Stack>
                </Notice>
              )}
            </Stack>
          </Panel>
        </Stack>
      ) : (
        <Panel title={phase === "ended" ? "Meeting ended" : "You left the meeting"}>
          <Stack>
            <Typography as="p">No attendance or recording has been created from this simulation.</Typography>
            <Inline>
              {phase === "left" && <Button onClick={() => setPhase("lobby")}>Rejoin meeting</Button>}
              <Button variant="outline" onClick={onReturn}>
                Back to workspace
              </Button>
            </Inline>
          </Stack>
        </Panel>
      )}
    </Stack>
  );
  if (renderClassroom) return renderClassroom(stage, sidePanel);
  return (
    <PageFrame width="wide">
      <RecordLayout
        header={
          <PageHeader
            title={title}
            subtitle="Fictional interactive meeting · no live audio or video"
            actions={
              <Button variant="outline" onClick={onReturn}>
                Return to workspace
              </Button>
            }
          />
        }
        main={stage}
        rail={sidePanel}
        railLabel="Meeting tools"
      />
    </PageFrame>
  );
}
