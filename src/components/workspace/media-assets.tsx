import { useId, useState, useRef, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { QueryState } from "./query-state";
import { EmptyState } from "./empty-state";
import { FileUploader } from "./file-uploader";
import { useBrentwood } from "../ui/provider";

/** Selection and transfer are identical to the canonical file uploader. */
export function ImageUploader({ constraints, ...props }: ComponentProps<typeof FileUploader>) {
  return <FileUploader {...props} constraints={{ ...constraints, accept: constraints?.accept ?? "image/*" }} />;
}
export type ImageAsset = { id: string; src: string; name: string; alt: string; width?: number; height?: number };
/** URLs must be supplied by the application, not discovered or fetched by this component. */
export type MediaSourceState =
  { kind: "loading" } | { kind: "unavailable" | "error"; message: string } | { kind: "ready"; src: string };
function MediaUnavailable({
  state,
  onRetry,
}: {
  state: Exclude<MediaSourceState, { kind: "ready" }>;
  onRetry?: () => void;
}) {
  const { strings } = useBrentwood();
  return state.kind === "loading" ? (
    <QueryState loading={strings.media.opening} />
  ) : state.kind === "error" ? (
    <QueryState error={state.message} onRetry={onRetry} />
  ) : (
    <EmptyState title={strings.media.unavailable} description={state.message} />
  );
}
function ResolvedImage({ src, alt, onRetry }: { src: string; alt: string; onRetry?: () => void }) {
  const { strings } = useBrentwood();
  const [failed, setFailed] = useState(false);
  return failed ? (
    <QueryState
      error={strings.media.imageFailed}
      onRetry={
        onRetry
          ? () => {
              setFailed(false);
              onRetry();
            }
          : undefined
      }
    />
  ) : (
    <img src={src} alt={alt} onError={() => setFailed(true)} className="block max-h-[60dvh] w-full object-contain" />
  );
}
/** Image preview with honest load-failure and recovery states. */
export function ImagePreview({
  title,
  alt,
  state,
  onRetry,
  caption,
}: {
  title: string;
  alt: string;
  state: MediaSourceState;
  onRetry?: () => void;
  caption?: ReactNode;
}) {
  return (
    <figure aria-label={title} className="min-w-0 space-y-2">
      <Surface tone="subtle" padding="compact">
        {state.kind === "ready" ? (
          <ResolvedImage key={state.src} src={state.src} alt={alt} onRetry={onRetry} />
        ) : (
          <MediaUnavailable state={state} onRetry={onRetry} />
        )}
      </Surface>
      {caption && <figcaption className="text-sm text-muted-foreground [overflow-wrap:anywhere]">{caption}</figcaption>}
    </figure>
  );
}
/** Controlled asset selection, reusable for galleries, logos and avatars. */
export function ImageGallery({
  label,
  items,
  selectedId,
  onSelect,
  disabled = false,
}: {
  label: string;
  items: readonly ImageAsset[];
  selectedId?: string;
  onSelect: (id: string) => void;
  disabled?: boolean;
}) {
  const { strings } = useBrentwood();
  const selected = items.find((item) => item.id === selectedId);
  return (
    <section aria-label={label} className="min-w-0 space-y-3">
      {selected && (
        <ImagePreview
          title={selected.name}
          alt={selected.alt}
          state={{ kind: "ready", src: selected.src }}
          caption={selected.name}
        />
      )}
      {!items.length ? (
        <EmptyState title={strings.media.noImages} description={strings.media.noImagesHint} />
      ) : (
        <ul className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="min-w-0">
              <Button
                variant={item.id === selectedId ? "outline-selected" : "outline"}
                className="h-auto w-full flex-col items-stretch p-2"
                disabled={disabled}
                aria-pressed={item.id === selectedId}
                onClick={() => onSelect(item.id)}
              >
                <img src={item.src} alt="" className="aspect-video w-full object-contain" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{item.name}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
export type ImageMetadata = { name: string; alt: string };
/** Alternative text is never generated from the filename. Empty alt is valid for decorative assets. */
export function ImageMetadataFields({
  value,
  onChange,
  disabled = false,
  readOnly = false,
}: {
  value: ImageMetadata;
  onChange: (value: ImageMetadata) => void;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  const { strings } = useBrentwood();
  return (
    <Stack>
      <Field label={strings.media.imageName}>
        <Input
          value={value.name}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(event) => onChange({ ...value, name: event.target.value })}
        />
      </Field>
      <Field label={strings.media.altText} description={strings.media.altTextHint}>
        <Input
          value={value.alt}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(event) => onChange({ ...value, alt: event.target.value })}
        />
      </Field>
    </Stack>
  );
}
export type ImageCrop = { x: number; y: number; width: number; height: number };
export type CropAspectRatio = "free" | "1:1" | "4:3" | "16:9" | "3:4";
const ratios: Record<Exclude<CropAspectRatio, "free">, number> = {
  "1:1": 1,
  "4:3": 4 / 3,
  "16:9": 16 / 9,
  "3:4": 3 / 4,
};
function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));
}
/** Clamp to supplied source-pixel bounds. The crop is a selection, not a saved or encoded file. */
function constrain(crop: ImageCrop, width: number, height: number, ratio: CropAspectRatio): ImageCrop {
  const aspect = ratio === "free" ? undefined : ratios[ratio];
  const w = clamp(
    crop.width,
    Math.min(1, width, aspect === undefined ? width : height * aspect),
    aspect === undefined ? width : Math.min(width, height * aspect),
  );
  const h = aspect === undefined ? clamp(crop.height, 1, height) : w / aspect;
  return { x: clamp(crop.x, 0, width - w), y: clamp(crop.y, 0, height - h), width: w, height: h };
}
/** Pixel-coordinate crop editor with keyboard-accessible numeric fields and an exact crop preview. */
export function ImageCropper({
  src,
  alt,
  sourceWidth,
  sourceHeight,
  value,
  ratio,
  onChange,
  onRatioChange,
  disabled = false,
  interactive = false,
}: {
  src: string;
  alt: string;
  sourceWidth: number;
  sourceHeight: number;
  value: ImageCrop;
  ratio: CropAspectRatio;
  onChange: (value: ImageCrop) => void;
  onRatioChange: (ratio: CropAspectRatio) => void;
  disabled?: boolean;
  interactive?: boolean;
}) {
  const { strings } = useBrentwood();
  const clipId = useId();
  const drag = useRef<{ pointer: number; x: number; y: number; crop: ImageCrop; scale: number } | null>(null);
  if (!Number.isFinite(sourceWidth) || !Number.isFinite(sourceHeight) || sourceWidth < 1 || sourceHeight < 1)
    return <EmptyState title={strings.media.dimensionsUnavailable} description={strings.media.dimensionsHint} />;
  const crop = constrain(value, sourceWidth, sourceHeight, ratio);
  function update(key: keyof ImageCrop, number: number) {
    if (Number.isFinite(number)) onChange(constrain({ ...crop, [key]: number }, sourceWidth, sourceHeight, ratio));
  }
  return (
    <Stack className="min-w-0">
      <Field label={strings.media.aspectRatio}>
        <Select
          value={ratio}
          disabled={disabled}
          onChange={(event) => {
            const next = event.target.value as CropAspectRatio;
            onRatioChange(next);
            onChange(constrain(crop, sourceWidth, sourceHeight, next));
          }}
        >
          <option value="free">{strings.media.ratioFree}</option>
          <option value="1:1">{strings.media.ratioSquare}</option>
          <option value="4:3">{strings.media.ratioLandscape}</option>
          <option value="16:9">{strings.media.ratioWide}</option>
          <option value="3:4">{strings.media.ratioPortrait}</option>
        </Select>
      </Field>
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
        {(
          [
            ["x", strings.media.crop_x, 0, sourceWidth - crop.width],
            ["y", strings.media.crop_y, 0, sourceHeight - crop.height],
            ["width", strings.media.crop_width, 1, sourceWidth],
            ["height", strings.media.crop_height, 1, sourceHeight],
          ] as const
        ).map(([key, label, min, max]) => (
          <Field key={key} label={strings.media.pixels(label)}>
            <Input
              type="number"
              min={min}
              max={max}
              step="any"
              value={Math.round(crop[key] * 100) / 100}
              disabled={disabled || (key === "height" && ratio !== "free")}
              onChange={(event) => update(key, event.target.valueAsNumber)}
            />
          </Field>
        ))}
      </div>
      {interactive && (
        <Stack gap="compact">
          <Field label={strings.media.cropZoom} description={strings.media.cropZoomHint}>
            <Input
              type="range"
              min={1}
              max={Math.max(1, Math.min(8, sourceWidth, sourceHeight))}
              step={0.01}
              disabled={disabled}
              value={Math.min(
                Math.max(1, Math.min(8, sourceWidth, sourceHeight)),
                (ratio === "free" ? sourceWidth : Math.min(sourceWidth, sourceHeight * ratios[ratio])) / crop.width,
              )}
              onChange={(event) => {
                const full = ratio === "free" ? sourceWidth : Math.min(sourceWidth, sourceHeight * ratios[ratio]);
                const width = full / event.target.valueAsNumber,
                  height = ratio === "free" ? (width * crop.height) / crop.width : width / ratios[ratio];
                onChange(
                  constrain(
                    { x: crop.x + (crop.width - width) / 2, y: crop.y + (crop.height - height) / 2, width, height },
                    sourceWidth,
                    sourceHeight,
                    ratio,
                  ),
                );
              }}
            />
          </Field>
          <svg
            role="img"
            aria-label={strings.media.cropSelection}
            viewBox={`0 0 ${sourceWidth} ${sourceHeight}`}
            className="block w-full max-h-[45dvh]"
            onPointerDown={(event) => {
              if (disabled || event.button !== 0) return;
              const svg = event.currentTarget,
                point = svg.createSVGPoint();
              point.x = event.clientX;
              point.y = event.clientY;
              const matrix = svg.getScreenCTM();
              if (!matrix) return;
              const p = point.matrixTransform(matrix.inverse());
              if (p.x < crop.x || p.x > crop.x + crop.width || p.y < crop.y || p.y > crop.y + crop.height) return;
              drag.current = {
                pointer: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                crop,
                scale: Math.hypot(matrix.a, matrix.b),
              };
              svg.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const start = drag.current;
              if (disabled || !start || start.pointer !== event.pointerId || !start.scale) return;
              onChange(
                constrain(
                  {
                    ...start.crop,
                    x: start.crop.x + (event.clientX - start.x) / start.scale,
                    y: start.crop.y + (event.clientY - start.y) / start.scale,
                  },
                  sourceWidth,
                  sourceHeight,
                  ratio,
                ),
              );
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          >
            <image href={src} width={sourceWidth} height={sourceHeight} preserveAspectRatio="none" />
            <rect
              x={crop.x}
              y={crop.y}
              width={crop.width}
              height={crop.height}
              fill="none"
              stroke="white"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              className={disabled ? "" : "cursor-move touch-none"}
            />
            <rect
              x={crop.x}
              y={crop.y}
              width={crop.width}
              height={crop.height}
              fill="transparent"
              className={disabled ? "" : "cursor-move touch-none"}
            />
          </svg>
          <Typography as="p" variant="caption" tone="muted">
            {strings.media.cropHint}
          </Typography>
        </Stack>
      )}
      <Surface tone="subtle" padding="compact">
        <svg
          role="img"
          aria-label={strings.media.cropPreview(alt)}
          viewBox={[crop.x, crop.y, crop.width, crop.height].join(" ")}
          className="block max-h-[45dvh] w-full"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={crop.x} y={crop.y} width={crop.width} height={crop.height} />
            </clipPath>
          </defs>
          <image
            href={src}
            x="0"
            y="0"
            width={sourceWidth}
            height={sourceHeight}
            preserveAspectRatio="none"
            clipPath={"url(#" + clipId + ")"}
          />
        </svg>
      </Surface>
      <Typography as="p" variant="caption" tone="muted">
        {strings.media.cropSummary(Math.round(crop.width), Math.round(crop.height))}
      </Typography>
    </Stack>
  );
}
export type MediaTranscriptLine = { id: string; timeLabel?: string; text: string };
export function MediaTranscript({
  title: titleProp,
  lines,
}: {
  title?: string;
  lines: readonly MediaTranscriptLine[];
}) {
  const { strings } = useBrentwood();
  const title = titleProp ?? strings.media.transcript;
  const id = useId();
  return (
    <section aria-labelledby={id} className="min-w-0 space-y-2">
      <Typography id={id} as="h3" variant="subheading">
        {title}
      </Typography>
      {lines.length ? (
        <ol className="space-y-2">
          {lines.map((line) => (
            <li key={line.id} className="min-w-0 border-b border-border pb-2">
              {line.timeLabel && (
                <Typography as="p" variant="caption" tone="muted">
                  {line.timeLabel}
                </Typography>
              )}
              <Typography as="p" variant="body" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                {line.text}
              </Typography>
            </li>
          ))}
        </ol>
      ) : (
        <Typography as="p" variant="body" tone="muted">
          {strings.media.noTranscript}
        </Typography>
      )}
    </section>
  );
}
type AudioObservations = Pick<ComponentProps<"audio">, "onPlay" | "onPause" | "onEnded" | "onError">;
function ResolvedAudio({
  title,
  src,
  onRetry,
  onPlay,
  onPause,
  onEnded,
  onError,
}: {
  title: string;
  src: string;
  onRetry?: () => void;
} & AudioObservations) {
  const { strings } = useBrentwood();
  const [failed, setFailed] = useState(false);
  return failed ? (
    <QueryState
      error={strings.media.audioFailed}
      onRetry={
        onRetry
          ? () => {
              setFailed(false);
              onRetry();
            }
          : undefined
      }
    />
  ) : (
    // Audio has no caption track; AudioPlayer pairs it with a text transcript instead (WCAG 1.2.1).
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <audio
      aria-label={title}
      src={src}
      controls
      preload="metadata"
      className="block w-full"
      onPlay={onPlay}
      onPause={onPause}
      onEnded={onEnded}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
    >
      {strings.media.audioUnsupported}
    </audio>
  );
}
/** Native audio playback. Each ready-source session has independent recovery state.
 * No playback-to-completion inference and no autoplay. */
export function AudioPlayer({
  title,
  state,
  onRetry,
  transcript,
  onPlay,
  onPause,
  onEnded,
  onError,
}: {
  title: string;
  state: MediaSourceState;
  onRetry?: () => void;
  transcript?: readonly MediaTranscriptLine[];
} & AudioObservations) {
  return (
    <section aria-label={title} className="min-w-0 space-y-3">
      <Typography as="h3" variant="subheading">
        {title}
      </Typography>
      {state.kind === "ready" ? (
        <ResolvedAudio
          key={state.src}
          title={title}
          src={state.src}
          onRetry={onRetry}
          onPlay={onPlay}
          onPause={onPause}
          onEnded={onEnded}
          onError={onError}
        />
      ) : (
        <MediaUnavailable state={state} onRetry={onRetry} />
      )}
      {transcript && <MediaTranscript lines={transcript} />}
    </section>
  );
}
/** Provider-independent document preview using caller-rendered page images.
 * Does not execute document markup, load a PDF parser, or grant access. */
export function DocumentPreview({
  title,
  pages,
  pageId,
  onPageChange,
  onDownload,
  downloadAllowed = false,
  state,
}: {
  title: string;
  pages: readonly ImageAsset[];
  pageId?: string;
  onPageChange: (id: string) => void;
  onDownload?: () => void;
  downloadAllowed?: boolean;
  state: { kind: "ready" } | Exclude<MediaSourceState, { kind: "ready" }>;
}) {
  const { strings } = useBrentwood();
  const selected = pages.findIndex((page) => page.id === pageId);
  const page = pages[selected];
  return (
    <section aria-label={title} className="min-w-0 space-y-3">
      <Inline justify="between">
        <Typography as="h3" variant="subheading">
          {title}
        </Typography>
        {downloadAllowed && onDownload && (
          <Button variant="outline" onClick={onDownload}>
            {strings.media.downloadDocument}
          </Button>
        )}
      </Inline>
      {state.kind !== "ready" ? (
        <MediaUnavailable state={state} />
      ) : !page ? (
        <EmptyState title={strings.media.previewUnavailable} description={strings.media.noPageSelected} />
      ) : (
        <>
          <ImagePreview title={page.name} alt={page.alt} state={{ kind: "ready", src: page.src }} />
          <Inline justify="between">
            <Button
              variant="outline"
              disabled={selected <= 0}
              onClick={() => {
                const previous = pages[selected - 1];
                if (previous) onPageChange(previous.id);
              }}
            >
              {strings.navigation.previousPage}
            </Button>
            <Typography as="p" role="status" variant="caption">
              {strings.pageOf(selected + 1, pages.length)}
            </Typography>
            <Button
              variant="outline"
              disabled={selected >= pages.length - 1}
              onClick={() => {
                const next = pages[selected + 1];
                if (next) onPageChange(next.id);
              }}
            >
              {strings.navigation.nextPage}
            </Button>
          </Inline>
        </>
      )}
    </section>
  );
}
