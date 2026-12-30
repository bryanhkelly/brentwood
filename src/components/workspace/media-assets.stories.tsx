import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import {
  MediaImage,
  ImageUploader,
  ImageGallery,
  ImageMetadataFields,
  ImageCropper,
  ImagePreview,
  AudioPlayer,
  DocumentPreview,
  Stack,
  Button,
  type MediaSourceState,
  type ImageAsset,
  type ImageCrop,
  type CropAspectRatio,
  type AttachmentItem,
  type ImageMetadata,
} from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Media assets", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
// Original fictional vector fixture; no external dependency.
const picture = (color: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="' +
      color +
      '"/><rect x="50" y="50" width="120" height="80" fill="white"/></svg>',
  );
const images: ImageAsset[] = [
  {
    id: "1",
    name: "Community image",
    src: picture("#304665"),
    alt: "White rectangle on blue background",
    width: 400,
    height: 300,
  },
  {
    id: "2",
    name: "Learning image",
    src: picture("#47705c"),
    alt: "White rectangle on green background",
    width: 400,
    height: 300,
  },
];
function AssetExample() {
  const [selected, setSelected] = useState("1");
  const [metadata, setMetadata] = useState<ImageMetadata>({
    name: "Community image",
    alt: "White rectangle on blue background",
  });
  const [ratio, setRatio] = useState<CropAspectRatio>("free");
  const [crop, setCrop] = useState<ImageCrop>({ x: 0, y: 0, width: 400, height: 300 });
  const [files, setFiles] = useState<AttachmentItem[]>([]);
  const item = images.find((image) => image.id === selected) ?? images[0]!;
  return (
    <Stack className="max-w-2xl">
      <h2 className="text-lg font-semibold">Image asset management</h2>
      <ImageUploader
        label="Choose image"
        items={files}
        onSelectFiles={(results) =>
          setFiles(
            results.map(({ file, rejection }, i) => ({
              id: String(i),
              name: file.name,
              mimeType: file.type,
              size: file.size,
              state: rejection ? { kind: "rejected", detail: rejection } : { kind: "selected" },
              actions: { remove: true },
            })),
          )
        }
        actions={{ onRemove: (id) => setFiles((items) => items.filter((item) => item.id !== id)) }}
      />
      <ImageGallery
        label="Available images"
        items={images}
        selectedId={selected}
        onSelect={(id) => {
          const next = images.find((image) => image.id === id);
          if (!next) return;
          setSelected(id);
          setMetadata({ name: next.name, alt: next.alt });
        }}
      />
      <ImageMetadataFields value={metadata} onChange={setMetadata} />
      <ImageCropper
        src={item.src}
        alt={metadata.alt}
        sourceWidth={400}
        sourceHeight={300}
        value={crop}
        ratio={ratio}
        onChange={setCrop}
        onRatioChange={setRatio}
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <AssetExample /> };
export const AssetInteraction: Story = {
  render: () => <AssetExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const learning = canvas.getByRole("radio", { name: "Learning image" });
    await userEvent.click(learning);
    await expect(learning).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Community image" })).not.toBeChecked();
    await expect(canvas.getByRole("textbox", { name: "Image name" })).toHaveValue("Learning image");
    await userEvent.selectOptions(await canvas.findByLabelText("Aspect ratio"), "1:1");
    await expect(canvas.getByLabelText("Crop width (pixels)")).toHaveValue(300);
    await expect(canvas.getByLabelText("Crop height (pixels)")).toHaveValue(300);
    await expect(canvas.getByLabelText("Crop height (pixels)")).toBeDisabled();
    await expect(canvas.getByRole("img", { name: /Crop preview/ })).toHaveAttribute("viewBox", "0 0 300 300");
    await userEvent.upload(
      canvas.getByLabelText("Choose image"),
      new File(["image"], "sample.png", { type: "image/png" }),
    );
    await expect(canvas.getByText("sample.png")).toBeVisible();
  },
};
const portrait =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="400"><rect width="240" height="400" fill="#745b46"/><circle cx="192" cy="64" r="32" fill="#f4d35e"/></svg>',
  );
const transparentMark =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><path d="M32 32h176v176H32z" fill="none" stroke="#304665" stroke-width="20"/><path d="m65 160 55-80 55 80" fill="none" stroke="#47705c" stroke-width="20"/></svg>',
  );
export const ImageGeometryAndFallbacks: Story = {
  render: () => (
    <div className="grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
      <MediaImage
        src={portrait}
        alt="Portrait artwork with a yellow focal detail"
        ratio="wide"
        focalPoint={{ x: 120, y: -20 }}
        width={240}
        height={400}
        className="w-full"
      />
      <MediaImage
        src={transparentMark}
        alt="Fictional institutional mark"
        ratio="square"
        fit="contain"
        width={240}
        height={240}
        className="w-full"
      />
      <MediaImage alt="Missing community artwork" ratio="square" className="w-full" />
      <MediaImage
        src="data:image/png;base64,invalid"
        alt="Failed instructional artwork"
        ratio="landscape"
        className="w-full"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const portraitImage = canvas.getByRole("img", { name: "Portrait artwork with a yellow focal detail" });
    await expect(portraitImage).toHaveStyle({ objectPosition: "100% 0%" });
    await expect(portraitImage).toHaveAttribute("width", "240");
    await expect(portraitImage).toHaveAttribute("height", "400");
    await expect(canvas.getByRole("img", { name: "Fictional institutional mark" })).toHaveAttribute(
      "data-fit",
      "contain",
    );
    await expect(canvas.getByRole("img", { name: "Missing community artwork" })).toHaveAttribute("data-media-fallback");
    await waitFor(() =>
      expect(canvas.getByRole("img", { name: "Failed instructional artwork" })).toHaveAttribute("data-media-fallback"),
    );
  },
};
export const ImageFailure: Story = {
  render: () => (
    <ImagePreview title="Example image" alt="Example" state={{ kind: "ready", src: "data:image/png;base64,invalid" }} />
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    await waitFor(() => expect(within(canvasElement).getByText("Image could not be displayed.")).toBeVisible());
  },
};
function DocumentExample() {
  const [page, setPage] = useState("1");
  const [message, setMessage] = useState("");
  return (
    <Stack className="max-w-xl">
      <DocumentPreview
        title="Evidence document"
        pages={images}
        pageId={page}
        onPageChange={setPage}
        state={{ kind: "ready" }}
        downloadAllowed
        onDownload={() => setMessage("Download requested")}
      />
      <p role="status">{message}</p>
    </Stack>
  );
}
export const DocumentPagination: Story = {
  render: () => <DocumentExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Previous page" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByText("Page 2 of 2")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Next page" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Download document" }));
    await expect(canvas.getByText("Download requested")).toBeVisible();
  },
};
export const AudioUnavailable: Story = {
  render: () => (
    <AudioPlayer
      title="Example audio"
      state={{ kind: "unavailable", message: "No recording." }}
      transcript={[{ id: "1", timeLabel: "00:00", text: "Welcome to the learning session." }]}
    />
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No recording.")).toBeVisible();
    await expect(canvas.getByText("Welcome to the learning session.")).toBeVisible();
  },
};

// Original PCM WAV fixture. Eight thousand silent mono samples, 8-bit, 8 kHz.
function fixtureAudio(sample = 128) {
  const buffer = new ArrayBuffer(44 + 8000),
    view = new DataView(buffer),
    bytes = new Uint8Array(buffer);
  function tag(offset: number, value: string) {
    for (let i = 0; i < value.length; i++) bytes[offset + i] = value.charCodeAt(i);
  }
  tag(0, "RIFF");
  view.setUint32(4, buffer.byteLength - 8, true);
  tag(8, "WAVE");
  tag(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  tag(36, "data");
  view.setUint32(40, 8000, true);
  bytes.fill(sample, 44);
  return "data:audio/wav;base64," + btoa(String.fromCharCode(...bytes));
}
const sourceA = fixtureAudio(),
  sourceB = fixtureAudio(129);
function AudioRecoveryExample() {
  const [state, setState] = useState<MediaSourceState>({ kind: "ready", src: sourceA }),
    [errors, setErrors] = useState(0);
  return (
    <Stack>
      <AudioPlayer
        title="Recovery example audio"
        state={state}
        onError={() => setErrors((n) => n + 1)}
        onRetry={() => setState({ kind: "loading" })}
      />
      <p>Observed errors: {errors}</p>
      <Button onClick={() => setState({ kind: "loading" })}>Observe loading</Button>
      <Button onClick={() => setState({ kind: "ready", src: sourceA })}>Open source A</Button>
      <Button onClick={() => setState({ kind: "ready", src: sourceB })}>Open source B</Button>
    </Stack>
  );
}
export const AudioSourceRecovery: Story = {
  render: () => <AudioRecoveryExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    const audio = () => canvasElement.querySelector("audio");
    await waitFor(() => expect(audio()?.readyState ?? 0).toBeGreaterThanOrEqual(1), { timeout: 5000 });
    const current = audio();
    if (!current) throw new Error("Ready audio element missing");
    current.dispatchEvent(new Event("error"));
    await waitFor(() => expect(c.getByText("Audio could not be played.")).toBeVisible());
    await userEvent.click(c.getByRole("button", { name: "Retry" }));
    await expect(c.getByRole("status", { name: "Opening media…" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Open source A" }));
    await waitFor(() => expect(audio()?.readyState ?? 0).toBeGreaterThanOrEqual(1), { timeout: 5000 });
    const reopened = audio();
    if (!reopened) throw new Error("Reopened audio element missing");
    reopened.dispatchEvent(new Event("error"));
    await waitFor(() => expect(c.getByText("Audio could not be played.")).toBeVisible());
    await userEvent.click(c.getByRole("button", { name: "Open source B" }));
    await waitFor(() => expect(audio()?.readyState ?? 0).toBeGreaterThanOrEqual(1), { timeout: 5000 });
    await userEvent.click(c.getByRole("button", { name: "Open source A" }));
    await waitFor(() => expect(audio()?.readyState ?? 0).toBeGreaterThanOrEqual(1), { timeout: 5000 });
    await expect(c.getByText("Observed errors: 2")).toBeVisible();
  },
};
export const AudioChaptersAndTranscript: Story = {
  render: () => (
    <AudioPlayer
      title="Source evaluation narration"
      state={{ kind: "ready", src: sourceA }}
      chapters={[
        { id: "source", title: "Inspect the source", startTime: 0, timeLabel: "Start" },
        { id: "evidence", title: "Evaluate evidence", startTime: 0.5, timeLabel: "0.5 seconds" },
      ]}
      transcript={[
        { id: "source", text: "Begin by identifying the publisher.", startTime: 0, timeLabel: "Start" },
        { id: "evidence", text: "Then compare the supporting evidence.", startTime: 0.5, timeLabel: "0.5 seconds" },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const audio = canvasElement.querySelector("audio")!;
    await waitFor(() => expect(audio.readyState).toBeGreaterThanOrEqual(1), { timeout: 5000 });
    await userEvent.click(canvas.getByRole("button", { name: "Seek to 0.5 seconds" }));
    await expect(audio.currentTime).toBe(0.5);
    await expect(canvas.getByRole("button", { name: "Evaluate evidence 0.5 seconds" })).toHaveAttribute(
      "aria-current",
      "time",
    );
    await expect(canvas.getByText("Then compare the supporting evidence.").closest("li")).toHaveAttribute(
      "aria-current",
      "time",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Seek to Start" }));
    await expect(audio.currentTime).toBe(0);
    await expect(canvas.getByText("Begin by identifying the publisher.").closest("li")).toHaveAttribute(
      "aria-current",
      "time",
    );
  },
};
function InteractiveCrop() {
  const [value, setValue] = useState<ImageCrop>({ x: 50, y: 50, width: 200, height: 200 }),
    [ratio, setRatio] = useState<CropAspectRatio>("1:1");
  return (
    <ImageCropper
      interactive
      src={images[0]!.src}
      alt="Example crop"
      sourceWidth={400}
      sourceHeight={300}
      value={value}
      ratio={ratio}
      onChange={setValue}
      onRatioChange={setRatio}
    />
  );
}
export const CropZoomAndOffsets: Story = {
  render: () => <InteractiveCrop />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement),
      zoom = await c.findByRole("slider", { name: "Crop zoom" });
    await expect(c.getByLabelText("Crop width (pixels)")).toHaveValue(200);
    // The Storybook user-event adapter cannot emulate End on a range control.
    // Exercise the native value and bubbling input event rather than its unsupported keyboard emulation.
    const input = zoom as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    if (!setter) throw new Error("Native range value setter unavailable");
    setter.call(input, input.max);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(c.getByLabelText("Crop width (pixels)")).toHaveValue(37.5));
    await expect(c.getByRole("img", { name: "Crop selection on original image" })).toBeVisible();
  },
};
