import { useState } from "react";
import {
  Button,
  PageFrame,
  PageHeader,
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
      <h2>Facilitated learning example</h2>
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
        <h3>Public lesson prompt</h3>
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
export function FacilitatorSessionExample() {
  return (
    <PageFrame>
      <PageHeader title="Facilitator session" subtitle="Digital skills workshop · local simulation" />
      <Stack gap="section">
        <Pairing />
        <Playback />
        <Prompt />
      </Stack>
    </PageFrame>
  );
}

export function ClassroomDisplayExample() {
  return (
    <PageFrame>
      <PageHeader title="Classroom display" subtitle="Public presentation · local simulation" />
      <Display />
    </PageFrame>
  );
}
