import { useState, type ReactNode, type ComponentProps } from "react";
import { initialClassroom, type ClassroomProjection } from "./classroom-state";
import {
  Button,
  Typography,
  FacilitatorSessionPage,
  ClassroomDisplayPage,
  Stack,
  PairingCodePanel,
  DevicePairingPanel,
  SharedPlaybackControls,
  PresentationDisplay,
  ClassroomPromptComposer,
  ClassroomPromptResponse,
  type ClassroomPromptDraft,
  type ClassroomPromptState,
  type AssessmentResponse,
  type PairingOffer,
  type ClassroomConnectionState,
  type PairingCommandState,
  type PlaybackObservation,
  type PlaybackCommandState,
  type PresentationDisplayState,
} from "../../index";

export function Pairing() {
  const [offer, setOffer] = useState<PairingOffer>({
    kind: "active",
    code: "DEMO-ABCDE",
    expiresLabel: "10:30 AM",
    qr: { kind: "failed", detail: "QR rendering unavailable. Enter the code manually." },
  });
  const [code, setCode] = useState(""),
    [connection, setConnection] = useState<ClassroomConnectionState>({ kind: "not-connected" }),
    [command, setCommand] = useState<PairingCommandState>({ kind: "idle" });
  return (
    <Stack>
      <Typography as="h2" variant="section">
        Facilitated learning example
      </Typography>
      <PairingCodePanel
        offer={offer}
        onGenerate={() =>
          setOffer({ kind: "active", code: "DEMO-FGHIJ", expiresLabel: "10:45 AM", qr: { kind: "idle" } })
        }
      />
      <DevicePairingPanel
        code={code}
        onCodeChange={setCode}
        connection={connection}
        command={command}
        canPair
        canLeave
        onPair={() =>
          setCommand({ kind: "accepted", detail: "Pairing request accepted; awaiting connection readback." })
        }
        onLeave={() => {
          setConnection({ kind: "not-connected" });
          setCommand({ kind: "idle" });
        }}
        onRecheck={() => setConnection({ kind: "connected", roomLabel: "Example classroom" })}
      />
      <Button onClick={() => setOffer({ kind: "expired", detail: "Pairing code expired." })}>Observe expiry</Button>
      <Button
        onClick={() => setConnection({ kind: "unavailable", detail: "Current enrollment could not be verified." })}
      >
        Observe access failure
      </Button>
    </Stack>
  );
}

export function Playback() {
  const [mediaId, setMediaId] = useState("recording"),
    [position, setPosition] = useState("0"),
    [observed, setObserved] = useState<PlaybackObservation>({ kind: "paused" }),
    [command, setCommand] = useState<PlaybackCommandState>({ kind: "idle" });
  return (
    <Stack>
      <SharedPlaybackControls
        media={[
          { id: "recording", label: "Approved recording", commands: ["load", "play", "pause", "seek", "stop"] },
          { id: "embedded", label: "External recording", commands: ["load"] },
        ]}
        selectedId={mediaId}
        onMediaChange={setMediaId}
        position={position}
        onPositionChange={setPosition}
        observation={observed}
        command={command}
        enabled
        onCommand={(kind, id, seconds) =>
          setCommand({
            kind: "accepted",
            detail: "Accepted: " + kind + " " + id + (seconds === undefined ? "" : " at " + seconds),
          })
        }
      />
      <Button onClick={() => setObserved({ kind: "playing" })}>Observe playback</Button>
      <Button onClick={() => setObserved({ kind: "unavailable", detail: "Display access unavailable." })}>
        Lose display access
      </Button>
    </Stack>
  );
}

export function Display() {
  const [state, setState] = useState<PresentationDisplayState>({
    kind: "activation-required",
    detail: "A local gesture is needed to open this display.",
  });
  return (
    <Stack>
      <PresentationDisplay title="Classroom presentation" state={state} onActivate={() => setState({ kind: "ready" })}>
        <Typography as="h3" variant="subheading">
          Public lesson prompt
        </Typography>
      </PresentationDisplay>
      <Button onClick={() => setState({ kind: "unavailable", detail: "Authorization could not be rechecked." })}>
        Observe permission loss
      </Button>
    </Stack>
  );
}

export function Prompt() {
  const [draft, setDraft] = useState<ClassroomPromptDraft>({ prompt: "", kind: "single", choices: "Yes\nNo" });
  const [state, setState] = useState<ClassroomPromptState>({ kind: "waiting", detail: "Waiting for the facilitator." });
  const [release, setRelease] = useState<PairingCommandState>({ kind: "idle" }),
    [response, setResponse] = useState<PairingCommandState>({ kind: "idle" });
  const [answer, setAnswer] = useState<AssessmentResponse>("");
  return (
    <Stack>
      <ClassroomPromptComposer
        value={draft}
        onChange={setDraft}
        command={release}
        canRelease
        valid={draft.prompt.trim().length >= 5}
        onRelease={() => setRelease({ kind: "accepted", detail: "Prompt release accepted." })}
      />
      <Button
        onClick={() =>
          setState({
            kind: "open",
            question: {
              id: "example",
              prompt: draft.prompt,
              kind: "single",
              options: [
                { id: "yes", label: "Yes" },
                { id: "no", label: "No" },
              ],
            },
          })
        }
      >
        Observe released prompt
      </Button>
      <ClassroomPromptResponse
        state={state}
        value={answer}
        onChange={setAnswer}
        command={response}
        canSubmit
        valid={answer === "yes" || answer === "no"}
        onSubmit={() => setResponse({ kind: "accepted", detail: "Response accepted." })}
      />
      <Button onClick={() => setState({ kind: "closed", detail: "This question has closed." })}>
        Observe closed prompt
      </Button>
    </Stack>
  );
}
export function FacilitatorSessionExample({
  projection,
  onProjectionChange,
  onOpenDisplay,
  participation,
  operations,
  embedded = false,
}: {
  projection?: ClassroomProjection;
  onProjectionChange?: (value: ClassroomProjection) => void;
  onOpenDisplay?: () => void;
  participation?: ReactNode;
  operations?: ReactNode;
  embedded?: boolean;
} = {}) {
  const [localProjection, setLocalProjection] = useState(initialClassroom);
  const current = projection ?? localProjection;
  function change(patch: Partial<ClassroomProjection>) {
    const next = { ...current, ...patch };
    if (onProjectionChange) onProjectionChange(next);
    else setLocalProjection(next);
  }
  const offer: PairingOffer = current.join
    ? {
        kind: "active",
        ...current.join,
        qr: { kind: "failed", detail: "QR rendering unavailable. Enter the code manually." },
      }
    : { kind: "expired", detail: "Pairing code expired." };
  const [code, setCode] = useState("");
  const [connection, setConnection] = useState<ClassroomConnectionState>({ kind: "not-connected" });
  const [command, setCommand] = useState<PairingCommandState>({ kind: "idle" });
  const [selectedId, setSelectedId] = useState("recording");
  const [position, setPosition] = useState("0");
  const [observation, setObservation] = useState<PlaybackObservation>({ kind: "paused" });
  const [playbackCommand, setPlaybackCommand] = useState<PlaybackCommandState>({ kind: "idle" });
  const [draft, setDraft] = useState<ClassroomPromptDraft>({ prompt: "", kind: "single", choices: "Yes\nNo" });
  const [release, setRelease] = useState<PairingCommandState>({ kind: "idle" });
  const pairing: ComponentProps<typeof PairingCodePanel> = {
        offer,
        onGenerate: () => {
          const code = current.join?.code === "DEMO-FGHIJ" ? "DEMO-KLMNO" : "DEMO-FGHIJ";
          change({ join: { code, expiresLabel: "10:45 AM" } });
        },
  };
  const connectionProps: ComponentProps<typeof DevicePairingPanel> = {
        code,
        onCodeChange: setCode,
        connection,
        command,
        canPair: true,
        canLeave: true,
        onPair: () =>
          setCommand(
            offer.kind === "active" && code === offer.code
              ? { kind: "accepted", detail: "Pairing request accepted; awaiting connection readback." }
              : { kind: "failed", detail: "Use the current pairing code." },
          ),
        onLeave: () => {
          setConnection({ kind: "not-connected" });
          setCommand({ kind: "idle" });
        },
        onRecheck: () => {
          if (command.kind === "accepted") setConnection({ kind: "connected", roomLabel: "Example classroom" });
        },
  };
  const playback: ComponentProps<typeof SharedPlaybackControls> = {
        media: [{ id: "recording", label: "Approved recording", commands: ["load", "play", "pause", "seek", "stop"] }],
        selectedId,
        onMediaChange: setSelectedId,
        position,
        onPositionChange: setPosition,
        observation,
        command: playbackCommand,
        enabled: true,
        onCommand: (kind, id) => {
          setPlaybackCommand({ kind: "accepted", detail: "Accepted: " + kind + " " + id });
          if (kind === "play") setObservation({ kind: "playing" });
          if (kind === "pause" || kind === "stop") setObservation({ kind: "paused" });
        },
  };
  const prompt: ComponentProps<typeof ClassroomPromptComposer> = {
        value: draft,
        onChange: setDraft,
        command: release,
        canRelease: true,
        valid: draft.prompt.trim().length >= 5,
        onRelease: () => {
          setRelease({ kind: "accepted", detail: "Prompt release accepted." });
          change({
            prompt: {
              text: draft.prompt.trim(),
              releaseId: crypto.randomUUID(),
              ...(draft.kind === "single"
                ? {
                    choices: draft.choices
                      .split("\n")
                      .map((choice) => choice.trim())
                      .filter(Boolean),
                  }
                : {}),
            },
          });
        },
  };
  const actions = (
        <>
          <Button variant="outline" onClick={() => change({ join: null })}>
            Observe expiry
          </Button>
          {current.prompt && (
            <Button variant="outline" onClick={() => change({ prompt: null })}>
              Close question
            </Button>
          )}
          {onOpenDisplay && <Button onClick={onOpenDisplay}>Open classroom display</Button>}
        </>
  );
  if (embedded) {
    return (
      <Stack>
        <PairingCodePanel {...pairing} />
        <ClassroomPromptComposer {...prompt} />
        {actions}
        {participation}
      </Stack>
    );
  }
  return (
    <FacilitatorSessionPage
      subtitle="Digital skills workshop · local simulation"
      participation={participation}
      feedback={operations}
      pairing={pairing}
      connection={connectionProps}
      playback={playback}
      prompt={prompt}
      actions={actions}
    />
  );
}

export function ClassroomDisplayExample({
  onExit,
  projection,
}: { onExit?: () => void; projection?: ClassroomProjection } = {}) {
  const [state, setState] = useState<PresentationDisplayState>({
    kind: "activation-required",
    detail: "A local gesture is needed to open this display.",
  });
  return (
    <ClassroomDisplayPage
      state={state}
      join={projection ? (projection.join ?? undefined) : { code: "DEMO-ABCDE", expiresLabel: "10:30 AM" }}
      prompt={projection ? (projection.prompt ?? undefined) : { text: "Public lesson prompt", choices: ["Yes", "No"] }}
      onActivate={() => setState({ kind: "ready" })}
      onRecheck={() => setState({ kind: "activation-required", detail: "Reopen the display." })}
      onExit={onExit}
      onFullscreen={() => {
        void document.documentElement.requestFullscreen?.().catch(() => {});
      }}
    />
  );
}
