import { useCallback, useRef, useState, type VideoHTMLAttributes, type Ref } from "react";
import { Button } from "../ui/button";
import { Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Play } from "lucide-react";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { useScopedBrentwood } from "../ui/core-context";
import { mediaStrings } from "../ui/pattern-strings";
import { MediaChapterList, MediaTranscript, type MediaChapter, type MediaTranscriptLine } from "./media-assets";

const scopedStrings = { media: mediaStrings };

export type MediaCaption = { src: string; language: string; label: string; default?: boolean };

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

export type InstructionalMediaState =
  | { kind: "idle"; description?: string }
  | { kind: "loading" }
  | { kind: "unavailable"; message: string }
  | { kind: "error"; message: string }
  | {
      kind: "ready";
      src: string;
      captions?: readonly MediaCaption[];
      crossOrigin?: "anonymous" | "use-credentials";
      /** Caller-observed resume position in seconds; persistence remains application-owned. */
      startTime?: number;
    };

/** The caller supplies authorized sources only after activation. Playback is an
 * observation, not evidence of attendance, mastery or completion. */
export function InstructionalMedia({
  title,
  state,
  onActivate,
  videoRef,
  presentation = "standard",
  showTitle = true,
  controls = true,
  muted,
  chapters,
  chaptersLabel,
  transcript,
  onPlay,
  onPause,
  onEnded,
  onError,
  onLoadedMetadata,
  onTimeUpdate,
}: {
  title: string;
  state: InstructionalMediaState;
  onActivate: () => void;
  videoRef?: Ref<HTMLVideoElement>;
  /** Learning presentation only; delivery and media state remain caller-owned. */
  presentation?: "standard" | "learning";
  /** Suppress a redundant visible title when the classroom already presents it. */
  showTitle?: boolean;
  /** Facilitator-controlled playback can disable independent seeking. */
  controls?: boolean;
  muted?: boolean;
  chapters?: readonly MediaChapter[];
  chaptersLabel?: string;
  transcript?: readonly MediaTranscriptLine[];
} & Pick<
  VideoHTMLAttributes<HTMLVideoElement>,
  "onPlay" | "onPause" | "onEnded" | "onError" | "onLoadedMetadata" | "onTimeUpdate"
>) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const internalVideoRef = useRef<HTMLVideoElement>(null);
  const setVideoRef = useCallback(
    (node: HTMLVideoElement | null) => {
      internalVideoRef.current = node;
      assignRef(videoRef, node);
    },
    [videoRef],
  );
  const [observed, setObserved] = useState({ src: "", time: 0 });
  const currentTime = state.kind === "ready" && observed.src === state.src ? observed.time : 0;
  function seek(seconds: number) {
    if (!controls || state.kind !== "ready" || !internalVideoRef.current) return;
    internalVideoRef.current.currentTime = seconds;
    setObserved({ src: state.src, time: seconds });
  }
  return (
    <section aria-label={title} className="min-w-0">
      <Stack gap="standard">
        {showTitle && (
          <Typography as="h3" variant="subheading">
            {title}
          </Typography>
        )}
        {/* Caption tracks come from state.captions; the rule cannot see a mapped list. */}
        {state.kind === "ready" ? (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video
            key={state.src}
            ref={setVideoRef}
            aria-label={title}
            src={state.src}
            className="can-media-surface aspect-video w-full"
            playsInline
            controls={controls}
            muted={muted}
            preload="metadata"
            crossOrigin={state.crossOrigin}
            onPlay={onPlay}
            onPause={onPause}
            onEnded={onEnded}
            onError={onError}
            onLoadedMetadata={(event) => {
              const startTime = state.startTime;
              if (startTime !== undefined && Number.isFinite(startTime) && startTime >= 0) {
                event.currentTarget.currentTime = Math.min(startTime, event.currentTarget.duration || startTime);
                setObserved({ src: state.src, time: event.currentTarget.currentTime });
              }
              onLoadedMetadata?.(event);
            }}
            onTimeUpdate={(event) => {
              setObserved({ src: state.src, time: event.currentTarget.currentTime });
              onTimeUpdate?.(event);
            }}
          >
            {state.captions?.map((track) => (
              <track
                key={track.src + ":" + track.language}
                kind="captions"
                src={track.src}
                srcLang={track.language}
                label={track.label}
                default={track.default}
              />
            ))}
            {strings.media.videoUnsupported}
          </video>
        ) : (
          <Surface
            tone={presentation === "learning" && state.kind === "idle" ? "plain" : "subtle"}
            padding={presentation === "learning" && state.kind === "idle" ? "none" : "relaxed"}
          >
            {state.kind === "idle" ? (
              <Stack
                align="center"
                gap="standard"
                className={
                  presentation === "learning"
                    ? "can-media-surface aspect-video justify-center p-4 text-center"
                    : "min-h-40 justify-center text-center"
                }
              >
                {presentation === "learning" && (
                  <span
                    aria-hidden="true"
                    className="flex size-12 shrink-0 items-center justify-center border border-current"
                  >
                    <Play size={24} strokeWidth={1.5} />
                  </span>
                )}
                <QueryState
                  state={{
                    kind: "not-loaded",
                    message: state.description ?? strings.media.recordingDescription,
                  }}
                  actions={
                    <Button size={presentation === "learning" ? "lg" : "default"} onClick={onActivate}>
                      {strings.media.openRecording}
                    </Button>
                  }
                />
              </Stack>
            ) : state.kind === "loading" || state.kind === "error" ? (
              <QueryState
                {...pageQueryProps(
                  state.kind === "loading",
                  state.kind === "error" && state.message,
                  strings.media.openingRecording,
                  "media",
                  onActivate,
                )}
              />
            ) : (
              <QueryState state={{ kind: "unavailable", message: state.message }} />
            )}
          </Surface>
        )}
        {chapters && (
          <MediaChapterList
            label={chaptersLabel ?? strings.media.chapters}
            items={chapters}
            currentTime={currentTime}
            onSeek={seek}
            disabled={!controls || state.kind !== "ready"}
          />
        )}
        {transcript && (
          <MediaTranscript
            lines={transcript}
            currentTime={currentTime}
            onSeek={controls && state.kind === "ready" ? seek : undefined}
          />
        )}
      </Stack>
    </section>
  );
}
