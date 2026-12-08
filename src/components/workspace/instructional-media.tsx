import type { VideoHTMLAttributes, Ref } from "react";
import { Button } from "../ui/button";
import { Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Play } from "lucide-react";
import { EmptyState } from "./empty-state";
import { QueryState } from "./query-state";
import { useBrentwood } from "../ui/provider";

export type MediaCaption = { src: string; language: string; label: string; default?: boolean };
export type InstructionalMediaState =
  | { kind: "idle"; description?: string }
  | { kind: "loading" }
  | { kind: "unavailable"; message: string }
  | { kind: "error"; message: string }
  | { kind: "ready"; src: string; captions?: readonly MediaCaption[]; crossOrigin?: "anonymous" | "use-credentials" };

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
} & Pick<
  VideoHTMLAttributes<HTMLVideoElement>,
  "onPlay" | "onPause" | "onEnded" | "onError" | "onLoadedMetadata" | "onTimeUpdate"
>) {
  const { strings } = useBrentwood();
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
            ref={videoRef}
            aria-label={title}
            src={state.src}
            className="aspect-video w-full bg-black"
            playsInline
            controls={controls}
            muted={muted}
            preload="metadata"
            crossOrigin={state.crossOrigin}
            onPlay={onPlay}
            onPause={onPause}
            onEnded={onEnded}
            onError={onError}
            onLoadedMetadata={onLoadedMetadata}
            onTimeUpdate={onTimeUpdate}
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
                    ? "aspect-video min-h-40 justify-center bg-black p-4 text-center text-white"
                    : "min-h-40 justify-center text-center"
                }
              >
                {presentation === "learning" && (
                  <span
                    aria-hidden="true"
                    className="flex size-12 items-center justify-center border border-white text-white"
                  >
                    <Play size={24} strokeWidth={1.5} />
                  </span>
                )}
                <Typography as="p" tone="inherit" variant={presentation === "learning" ? "reading" : "body"}>
                  {state.description ?? strings.media.recordingDescription}
                </Typography>
                <Button size={presentation === "learning" ? "lg" : "default"} onClick={onActivate}>
                  {strings.media.openRecording}
                </Button>
              </Stack>
            ) : state.kind === "loading" ? (
              <QueryState loading={strings.media.openingRecording} />
            ) : state.kind === "error" ? (
              <QueryState error={state.message} onRetry={onActivate} />
            ) : (
              <EmptyState title={strings.media.recordingUnavailable} description={state.message} />
            )}
          </Surface>
        )}
      </Stack>
    </section>
  );
}
