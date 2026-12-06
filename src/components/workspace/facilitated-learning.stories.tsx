import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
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
const meta = { title: "03 Components/Facilitated learning", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Pairing() {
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
export const VisualReview: Story = { render: () => <Pairing /> };
export const PairingAndExpiry: Story = {
  render: () => <Pairing />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("textbox", { name: "Facilitator pairing code" }), "DEMO-ABCDE");
    await userEvent.click(c.getByRole("button", { name: "Pair device" }));
    await expect(c.getByText("Not connected", { exact: true })).toBeVisible();
    await expect(c.getByText("Pairing request accepted; awaiting connection readback.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Recheck connection" }));
    await expect(c.getByText("Connected", { exact: true })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe expiry" }));
    await expect(c.queryByText("DEMO-ABCDE", { exact: true })).not.toBeInTheDocument();
    await expect(c.getByText("Pairing code expired.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe access failure" }));
    await expect(c.queryByRole("button", { name: "Leave room" })).not.toBeInTheDocument();
    await expect(c.queryByRole("button", { name: "Pair device" })).not.toBeInTheDocument();
  },
};
function Playback() {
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
export const IndependentPlayback: Story = {
  render: () => <Playback />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /^Play$/ }));
    await expect(c.getByText("Accepted: play recording")).toBeVisible();
    await expect(c.getByText("Observed display: paused")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe playback" }));
    await expect(c.getByText("Observed display: playing")).toBeVisible();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Approved recording" }), "embedded");
    await expect(c.getByRole("button", { name: "Seek" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Lose display access" }));
    await expect(c.getByRole("button", { name: "Load video" })).toBeDisabled();
  },
};
function Display() {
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
export const PresentationAccess: Story = {
  render: () => <Display />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByText("Public lesson prompt")).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Activate display" }));
    await expect(c.getByText("Public lesson prompt")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe permission loss" }));
    await expect(c.queryByText("Public lesson prompt")).not.toBeInTheDocument();
  },
};

function Prompt() {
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
export const PrivatePromptResponse: Story = {
  render: () => <Prompt />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("textbox", { name: "Question" }), "Is the instruction clear?");
    await userEvent.click(c.getByRole("button", { name: "Release question" }));
    await expect(c.getByText("Prompt release accepted.")).toBeVisible();
    await expect(c.getByText("Waiting for the facilitator.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe released prompt" }));
    await userEvent.click(c.getByRole("radio", { name: "Yes" }));
    await userEvent.click(c.getByRole("button", { name: "Submit response" }));
    await expect(c.getByText("Response accepted.")).toBeVisible();
    await expect(c.getByRole("button", { name: "Submit response" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Observe closed prompt" }));
    await expect(c.queryByRole("radio", { name: "Yes" })).not.toBeInTheDocument();
  },
};
