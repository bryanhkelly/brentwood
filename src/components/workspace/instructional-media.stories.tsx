import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { InstructionalMedia, Stack, Typography, type InstructionalMediaState } from "../../index";

import { exampleRecording as ready } from "../../reference/fixtures/example-media";
const meta = { title: "03 Components/Instructional media", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [state, setState] = useState<InstructionalMediaState>({ kind: "idle" });
  const [observation, setObservation] = useState("Not played");
  return (
    <Stack className="max-w-2xl">
      <InstructionalMedia
        title="Example recording"
        state={state}
        onActivate={() =>
          setState(state.kind === "idle" ? { kind: "error", message: "Example source could not be opened." } : ready)
        }
        onPlay={() => setObservation("Playback started")}
        onEnded={() => setObservation("Playback ended")}
        onError={() => setState({ kind: "error", message: "Recording could not be played." })}
      />
      <Typography as="p" variant="body" role="status">
        {observation}
      </Typography>
      <Typography as="p" variant="caption" tone="muted">
        Playback does not record attendance or completion.
      </Typography>
    </Stack>
  );
}
export const ActivationAndPlayback: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector("video")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Open recording" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Example source could not be opened.");
    await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
    const video = canvasElement.querySelector("video")!;
    await waitFor(() => expect(video.readyState).toBeGreaterThanOrEqual(1));
    await expect(video.duration).toBeCloseTo(2);
    await expect(video.querySelector("track")).toHaveAttribute("srclang", "en");
    // This fixture is silent. Muted playback avoids autoplay policy interference
    // with Storybook synthetic events; production retains native user controls.
    video.muted = true;
    await video.play();
    await waitFor(() => expect(canvas.getByText("Playback started")).toBeVisible());
    await waitFor(() => expect(canvas.getByText("Playback ended")).toBeVisible(), { timeout: 6000 });
  },
};
export const ChaptersTranscriptAndResume: Story = {
  render: () => (
    <InstructionalMedia
      title="Source evaluation recording"
      state={{ ...ready, startTime: 0.5 }}
      onActivate={() => {}}
      chapters={[
        { id: "introduction", title: "Introduction", startTime: 0 },
        { id: "evidence", title: "Check the evidence", startTime: 1 },
      ]}
      transcript={[
        { id: "introduction", text: "Start with the source and its publication date.", startTime: 0 },
        { id: "evidence", text: "Compare the claim with independent evidence.", startTime: 1 },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const video = canvasElement.querySelector("video")!;
    await waitFor(() => expect(video.readyState).toBeGreaterThanOrEqual(1));
    await waitFor(() => expect(video.currentTime).toBe(0.5));
    await userEvent.click(canvas.getByRole("button", { name: "Check the evidence 00:01" }));
    await expect(video.currentTime).toBe(1);
    await expect(canvas.getByText("Compare the claim with independent evidence.").closest("li")).toHaveAttribute(
      "aria-current",
      "time",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Seek to 00:00" }));
    await expect(video.currentTime).toBe(0);
    await expect(canvas.getByText("Start with the source and its publication date.").closest("li")).toHaveAttribute(
      "aria-current",
      "time",
    );
  },
};
export const Loading: Story = {
  render: () => <InstructionalMedia title="Example recording" state={{ kind: "loading" }} onActivate={() => {}} />,
};
export const Unavailable: Story = {
  render: () => (
    <InstructionalMedia
      title="Example recording"
      state={{ kind: "unavailable", message: "No recording is supplied for this lesson." }}
      onActivate={() => {}}
    />
  ),
};
export const VisualReview: Story = {
  render: () => <InstructionalMedia title="Example recording" state={ready} onActivate={() => {}} />,
};
/** The media stage grows with its content instead of compressing the play symbol. */
export const NarrowLearningStage: Story = {
  render: () => (
    <div style={{ width: "18.5rem" }}>
      <InstructionalMedia
        title="Example recording"
        presentation="learning"
        state={{ kind: "idle", description: "Open the recording when you are ready to watch." }}
        onActivate={() => {}}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const stage = canvasElement.querySelector<HTMLElement>(".can-media-surface")!;
    const symbol = stage.firstElementChild!.getBoundingClientRect();
    await expect(symbol.height).toBeCloseTo(symbol.width, 0);
    await expect(stage.scrollHeight).toBeLessThanOrEqual(stage.clientHeight);
  },
};
