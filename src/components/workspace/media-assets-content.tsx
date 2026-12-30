import { useId, type ComponentType } from "react";
import type { ImageAsset, ImageMetadata, MediaSourceState, MediaTranscriptLine } from "./media-assets";
import type { PatternStrings } from "../ui/pattern-strings";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type MediaAssetsControls = {
  useScopedBrentwood: typeof import("../ui/core-context").useScopedBrentwood;
  scopedStrings: Pick<PatternStrings, "media" | "common" | "navigation">;
  Stack: typeof import("../ui/layout").Stack;
  Field: typeof import("../ui/field").Field;
  Input: typeof import("../ui/input").Input;
  Typography: typeof import("../ui/typography").Typography;
  mediaItemActive: (startTime?: number, endTime?: number, nextStart?: number, currentTime?: number) => boolean;
  mediaTimeLabel: (seconds: number) => string;
  cn: typeof import("../../lib/utils").cn;
  Button: typeof import("../ui/button").Button;
  Inline: typeof import("../ui/layout").Inline;
  MediaUnavailable: ComponentType<{ state: Exclude<MediaSourceState, { kind: "ready" }>; onRetry?: () => void }>;
  QueryState: typeof import("./query-state").QueryState;
  ImagePreview: typeof import("./media-assets").ImagePreview;
};

export type ImageMetadataFieldsContentProps = {
  value: ImageMetadata;
  onChange: (value: ImageMetadata) => void;
  disabled?: boolean;
  readOnly?: boolean;
};
export type MediaTranscriptContentProps = {
  title?: string;
  lines: readonly MediaTranscriptLine[];
  currentTime?: number;
  onSeek?: (seconds: number) => void;
};
export type DocumentPreviewContentProps = {
  title: string;
  pages: readonly ImageAsset[];
  pageId?: string;
  onPageChange: (id: string) => void;
  onDownload?: () => void;
  downloadAllowed?: boolean;
  state: { kind: "ready" } | Exclude<MediaSourceState, { kind: "ready" }>;
};

export function ImageMetadataFields({
  controls,
  value,
  onChange,
  disabled = false,
  readOnly = false,
}: ImageMetadataFieldsContentProps & { controls: MediaAssetsControls }) {
  const { useScopedBrentwood, scopedStrings, Stack, Field, Input } = controls;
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

export function MediaTranscript({
  controls,
  title: titleProp,
  lines,
  currentTime,
  onSeek,
}: MediaTranscriptContentProps & { controls: MediaAssetsControls }) {
  const { useScopedBrentwood, scopedStrings, Typography, mediaItemActive, mediaTimeLabel, cn, Button } = controls;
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

export function DocumentPreview({
  controls,
  title,
  pages,
  pageId,
  onPageChange,
  onDownload,
  downloadAllowed = false,
  state,
}: DocumentPreviewContentProps & { controls: MediaAssetsControls }) {
  const { useScopedBrentwood, scopedStrings, Inline, Typography, Button, MediaUnavailable, QueryState, ImagePreview } =
    controls;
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
