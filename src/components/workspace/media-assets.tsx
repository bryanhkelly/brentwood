import { Suspense, useId, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { QueryState } from "./query-state";
import { EmptyState } from "./empty-state";
import { FileUploader } from "./file-uploader";
import { SelectionCard } from "./selection-card";
import { useBrentwood } from "../ui/provider";
import { DeferredFeatureBoundary, useRetryableLazy } from "./deferred-feature-boundary";
import type { ImageCropperProps } from "./image-cropper-model";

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
  const { strings } = useBrentwood();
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
        <EmptyState title={strings.media.noImages} description={strings.media.noImagesHint} />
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
                  media={<img src={item.src} alt="" className="aspect-video w-full object-contain" />}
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
const loadCropperFields = () => import("./image-cropper-fields");
// Passed in rather than imported by the lazy module; see the note on RichContentEditor.
const cropControls = { Field, Input, Select, Stack, Surface, Typography, EmptyState };

/** The specialized crop editor loads on demand; the owner retains the controlled selection. */
export function ImageCropper(props: ImageCropperProps) {
  const { strings } = useBrentwood();
  const [CropperFields, reloadCropper] = useRetryableLazy(loadCropperFields);
  if (
    !Number.isFinite(props.sourceWidth) ||
    !Number.isFinite(props.sourceHeight) ||
    props.sourceWidth < 1 ||
    props.sourceHeight < 1
  )
    return <EmptyState title={strings.media.dimensionsUnavailable} description={strings.media.dimensionsHint} />;
  return (
    <DeferredFeatureBoundary
      onRetry={reloadCropper}
      fallback={(retry) => <QueryState error={strings.common.loadFailed} onRetry={retry} />}
    >
      <Suspense fallback={<QueryState loading={strings.loading} />}>
        <CropperFields {...props} controls={cropControls} strings={strings} />
      </Suspense>
    </DeferredFeatureBoundary>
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
    <section aria-labelledby={id} className="min-w-0 space-y-[var(--space-compact)]">
      <Typography id={id} as="h3" variant="subheading">
        {title}
      </Typography>
      {lines.length ? (
        <ol className="space-y-[var(--space-compact)]">
          {lines.map((line) => (
            <li key={line.id} className="min-w-0 border-b border-border pb-[var(--space-compact)]">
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
