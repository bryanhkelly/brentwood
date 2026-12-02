import type { VideoHTMLAttributes, Ref } from "react";
import { Button } from "../ui/button";
import { Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { QueryState } from "./query-state";

export type MediaCaption = {src:string;language:string;label:string;default?:boolean};
export type InstructionalMediaState =
  | {kind:"idle";description?:string}
  | {kind:"loading"}
  | {kind:"unavailable";message:string}
  | {kind:"error";message:string}
  | {kind:"ready";src:string;captions?:readonly MediaCaption[];crossOrigin?:"anonymous"|"use-credentials"};

/** The caller supplies authorized sources only after activation. Playback is an
 * observation, not evidence of attendance, mastery or completion. */
export function InstructionalMedia({title,state,onActivate,videoRef,onPlay,onPause,onEnded,onError,onLoadedMetadata,onTimeUpdate}:{
  title:string;
  state:InstructionalMediaState;
  onActivate:()=>void;
  videoRef?:Ref<HTMLVideoElement>;
}&Pick<VideoHTMLAttributes<HTMLVideoElement>,"onPlay"|"onPause"|"onEnded"|"onError"|"onLoadedMetadata"|"onTimeUpdate">){
  return <section aria-label={title} className="min-w-0">
    <Stack gap="standard">
      <Typography as="h3" variant="subheading">{title}</Typography>
      {state.kind==="ready"?<video key={state.src} ref={videoRef} aria-label={title} src={state.src}
        className="aspect-video w-full bg-black" playsInline controls preload="metadata" crossOrigin={state.crossOrigin}
        onPlay={onPlay} onPause={onPause} onEnded={onEnded} onError={onError} onLoadedMetadata={onLoadedMetadata} onTimeUpdate={onTimeUpdate}>
        {state.captions?.map(track=><track key={track.src+":"+track.language} kind="captions" src={track.src}
          srcLang={track.language} label={track.label} default={track.default}/>)}
        Your browser does not support video playback.
      </video>:<Surface tone="subtle" padding="relaxed">
        {state.kind==="idle"?<Stack align="center" gap="standard" className="min-h-40 justify-center text-center">
          <Typography as="p" variant="body">{state.description??"Open the recording when you are ready to watch."}</Typography>
          <Button onClick={onActivate}>Open recording</Button>
        </Stack>:state.kind==="loading"?<QueryState loading="Opening recording…"/>:state.kind==="error"?
          <QueryState error={state.message} onRetry={onActivate}/>:<EmptyState title="Recording unavailable" description={state.message}/>}
      </Surface>}
    </Stack>
  </section>;
}
