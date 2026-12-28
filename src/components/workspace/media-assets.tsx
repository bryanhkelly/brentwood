import { Suspense, useId, useRef, useState, type ComponentProps, type ReactNode, type Ref } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { EmptyState } from "./empty-state";
import { FileUploader } from "./file-uploader";
import { SelectionCard } from "./selection-card";
import { useScopedBrentwood } from "../ui/core-context";
import { mediaStrings, commonStrings, navigationStrings } from "../ui/pattern-strings";
import { DeferredFeatureBoundary, useRetryableLazy } from "./deferred-feature-boundary";
import type { ImageCropperProps } from "./image-cropper-model";
import { MediaImage } from "./media-image";
import { cn } from "../../lib/utils";

const scopedStrings = { media: mediaStrings, common: commonStrings, navigation: navigationStrings };

export type { ImageCrop, CropAspectRatio } from "./image-cropper-model";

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
  const { strings } = useScopedBrentwood(scopedStrings);
  return state.kind === "loading" || state.kind === "error" ? (
    <QueryState
      {...pageQueryProps(
        state.kind === "loading",
        state.kind === "error" && state.message,
        strings.media.opening,
        "media",
        onRetry,
      )}
    />
  ) : (
    <QueryState state={{ kind: "unavailable", message: state.message }} />
  );
}
function ResolvedImage({ src, alt, onRetry }: { src: string; alt: string; onRetry?: () => void }) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const [failed, setFailed] = useState(false);
  return failed ? (
    <QueryState
      state={{ kind: "error", message: strings.media.imageFailed }}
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
    <MediaImage src={src} alt={alt} fit="contain" onError={() => setFailed(true)} className="max-h-[60dvh] w-full" />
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
    <figure aria-label={title} className="min-w-0 space-y-[var(--space-compact)]">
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
  const { strings } = useScopedBrentwood(scopedStrings);
  const selected = items.find((item) => item.id === selectedId);
  const group = useId();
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
        <EmptyState kind="first-use" title={strings.media.noImages} description={strings.media.noImagesHint} />
      ) : (
        <fieldset disabled={disabled} className="min-w-0">
          <legend className="sr-only">{label}</legend>
          <ul className="grid min-w-0 grid-cols-2 gap-[var(--space-compact)] sm:grid-cols-3">
            {items.map((item) => (
              <li key={item.id} className="min-w-0">
                <SelectionCard
                  kind="radio"
                  name={group}
                  value={item.id}
                  title={item.name}
                  media={
                    <MediaImage
                      src={item.src}
                      alt=""
                      ratio="wide"
                      fit="contain"
                      width={item.width}
                      height={item.height}
                      loading="lazy"
                      className="w-full"
                    />
                  }
                  checked={item.id === selectedId}
                  disabled={disabled}
                  compact
                  onChange={(checked) => {
                    if (checked && !disabled) onSelect(item.id);
                  }}
                />
              </li>
            ))}
          </ul>
        </fieldset>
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
  const { strings } = useScopedBrentwood(scopedStrings);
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
const loadCropperFields = () => import("./image-cropper-fields");
// Passed in rather than imported by the lazy module; see the note on RichContentEditor.
const cropControls = { Field, Input, Select, Stack, Surface, Typography, QueryState };

/** The specialized crop editor loads on demand; the owner retains the controlled selection. */
export function ImageCropper(props: ImageCropperProps) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const [CropperFields, reloadCropper] = useRetryableLazy(loadCropperFields);
  if (
    !Number.isFinite(props.sourceWidth) ||
    !Number.isFinite(props.sourceHeight) ||
    props.sourceWidth < 1 ||
    props.sourceHeight < 1
  )
    return (
      <QueryState
        state={{
          kind: "unavailable",
          message: strings.media.dimensionsUnavailable + " " + strings.media.dimensionsHint,
        }}
      />
    );
  return (
    <DeferredFeatureBoundary
      onRetry={reloadCropper}
      fallback={(retry) => <QueryState state={{ kind: "error", message: strings.common.loadFailed }} onRetry={retry} />}
    >
      <Suspense fallback={<QueryState state={{ kind: "loading", message: strings.loading }} />}>
        <CropperFields {...props} controls={cropControls} strings={strings} />
      </Suspense>
    </DeferredFeatureBoundary>
  );
}
export type MediaTranscriptLine = {
  id: string;
  timeLabel?: string;
  text: string;
  /** Seconds from the start of the authorized media source. */
  startTime?: number;
  endTime?: number;
};
export type MediaChapter = {
  id: string;
  title: string;
  startTime: number;
  endTime?: number;
  timeLabel?: string;
};

function mediaTimeLabel(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const remainder = String(whole % 60).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${remainder}`
    : `${String(minutes).padStart(2, "0")}:${remainder}`;
}
function mediaItemActive(
  startTime: number | undefined,
  endTime: number | undefined,
  nextStart: number | undefined,
  currentTime?: number,
) {
  if (
    startTime === undefined ||
    !Number.isFinite(startTime) ||
    currentTime === undefined ||
    !Number.isFinite(currentTime)
  )
    return false;
  const end = endTime !== undefined && Number.isFinite(endTime) ? endTime : (nextStart ?? Infinity);
  return currentTime >= startTime && currentTime < end;
}

/** Chapter navigation for audio and video. Selection seeks the same native media element. */
export function MediaChapterList({
  label,
  items,
  currentTime,
  onSeek,
  disabled = false,
}: {
  label: string;
  items: readonly MediaChapter[];
  currentTime?: number;
  onSeek: (seconds: number) => void;
  disabled?: boolean;
}) {
  if (!items.length) return null;
  return (
    <nav aria-label={label} className="min-w-0">
      <ol className="space-y-[var(--space-compact)]">
        {items.map((item, index) => {
          const active = mediaItemActive(item.startTime, item.endTime, items[index + 1]?.startTime, currentTime);
          const time = item.timeLabel ?? mediaTimeLabel(item.startTime);
          return (
            <li key={item.id} className="min-w-0 border-b border-border pb-[var(--space-compact)]">
              <Button
                variant={active ? "outline-selected" : "ghost"}
                size="sm"
                aria-current={active ? "time" : undefined}
                disabled={disabled || !Number.isFinite(item.startTime) || item.startTime < 0}
                onClick={() => onSeek(item.startTime)}
              >
                <span>{item.title}</span>
                <span className="text-muted-foreground">{time}</span>
              </Button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
export function MediaTranscript({
  title: titleProp,
  lines,
  currentTime,
  onSeek,
}: {
  title?: string;
  lines: readonly MediaTranscriptLine[];
  currentTime?: number;
  onSeek?: (seconds: number) => void;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const title = titleProp ?? strings.media.transcript;
  const id = useId();
  return (
    <section aria-labelledby={id} className="min-w-0 space-y-[var(--space-compact)]">
      <Typography id={id} as="h3" variant="subheading">
        {title}
      </Typography>
      {lines.length ? (
        <ol className="space-y-[var(--space-compact)]">
          {lines.map((line, index) => {
            const active = mediaItemActive(line.startTime, line.endTime, lines[index + 1]?.startTime, currentTime);
            const seekable =
              onSeek && line.startTime !== undefined && Number.isFinite(line.startTime) && line.startTime >= 0;
            const time =
              line.startTime !== undefined ? (line.timeLabel ?? mediaTimeLabel(line.startTime)) : line.timeLabel;
            return (
              <li
                key={line.id}
                aria-current={active ? "time" : undefined}
                data-active={active ? "true" : undefined}
                className={cn(
                  "min-w-0 border-b border-s-2 border-b-border border-s-transparent ps-[var(--space-compact)] pb-[var(--space-compact)]",
                  active && "border-s-primary bg-muted/50",
                )}
              >
                {time &&
                  (seekable ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={strings.media.seekTo(time)}
                      onClick={() => onSeek(line.startTime!)}
                    >
                      {time}
                    </Button>
                  ) : (
                    <Typography as="p" variant="caption" tone="muted">
                      {time}
                    </Typography>
                  ))}
                <Typography as="p" variant="body" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {line.text}
                </Typography>
              </li>
            );
          })}
        </ol>
      ) : (
        <Typography as="p" variant="body" tone="muted">
          {strings.media.noTranscript}
        </Typography>
      )}
    </section>
  );
}
type AudioObservations = Pick<
  ComponentProps<"audio">,
  "onPlay" | "onPause" | "onEnded" | "onError" | "onLoadedMetadata" | "onTimeUpdate"
>;
function ResolvedAudio({
  title,
  src,
  mediaRef,
  onRetry,
  onPlay,
  onPause,
  onEnded,
  onError,
  onLoadedMetadata,
  onTimeUpdate,
}: {
  title: string;
  src: string;
  mediaRef: Ref<HTMLAudioElement>;
  onRetry?: () => void;
} & AudioObservations) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const [failed, setFailed] = useState(false);
  return failed ? (
    <QueryState
      state={{ kind: "error", message: strings.media.audioFailed }}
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
      ref={mediaRef}
      aria-label={title}
      src={src}
      controls
      preload="metadata"
      className="block w-full"
      onPlay={onPlay}
      onPause={onPause}
      onEnded={onEnded}
      onLoadedMetadata={onLoadedMetadata}
      onTimeUpdate={onTimeUpdate}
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
  chapters,
  chaptersLabel,
  onPlay,
  onPause,
  onEnded,
  onError,
  onLoadedMetadata,
  onTimeUpdate,
}: {
  title: string;
  state: MediaSourceState;
  onRetry?: () => void;
  transcript?: readonly MediaTranscriptLine[];
  chapters?: readonly MediaChapter[];
  chaptersLabel?: string;
} & AudioObservations) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const mediaRef = useRef<HTMLAudioElement>(null);
  const [observed, setObserved] = useState({ src: "", time: 0 });
  const currentTime = state.kind === "ready" && observed.src === state.src ? observed.time : 0;
  function seek(seconds: number) {
    if (state.kind !== "ready" || !mediaRef.current) return;
    mediaRef.current.currentTime = seconds;
    setObserved({ src: state.src, time: seconds });
  }
  return (
    <section aria-label={title} className="min-w-0 space-y-3">
      <Typography as="h3" variant="subheading">
        {title}
      </Typography>
      {state.kind === "ready" ? (
        <ResolvedAudio
          key={state.src}
          mediaRef={mediaRef}
          title={title}
          src={state.src}
          onRetry={onRetry}
          onPlay={onPlay}
          onPause={onPause}
          onEnded={onEnded}
          onError={onError}
          onLoadedMetadata={onLoadedMetadata}
          onTimeUpdate={(event) => {
            setObserved({ src: state.src, time: event.currentTarget.currentTime });
            onTimeUpdate?.(event);
          }}
        />
      ) : (
        <MediaUnavailable state={state} onRetry={onRetry} />
      )}
      {chapters && (
        <MediaChapterList
          label={chaptersLabel ?? strings.media.chapters}
          items={chapters}
          currentTime={currentTime}
          onSeek={seek}
        />
      )}
      {transcript && (
        <MediaTranscript
          lines={transcript}
          currentTime={currentTime}
          onSeek={state.kind === "ready" ? seek : undefined}
        />
      )}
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
  const { strings } = useScopedBrentwood(scopedStrings);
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
        <QueryState state={{ kind: "not-loaded", message: strings.media.noPageSelected }} />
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
