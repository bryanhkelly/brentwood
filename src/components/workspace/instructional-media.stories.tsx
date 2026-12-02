import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within,waitFor} from "storybook/test";
import {InstructionalMedia,Stack,Typography,type InstructionalMediaState} from "../../index";

// Original two-second silent blue-frame WebM generated for this story with
// FFmpeg lavfi color, 160x90, 4 fps, libvpx. No network or copyrighted lesson.
const exampleVideo="data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAALPEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggEjTbuMU6uEHFO7a1OsggK57AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjEuNy4xMDNXQYxMYXZmNjEuNy4xMDNEiYhAn0AAAAAAABZUrmvIrgEAAAAAAAA/14EBc8WIPxadJJ828CacgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4QO5rKA4JCwgaC6gVqagQJVsIRVuYEBElTDZ/tzc59jwIBnyJlFo4dFTkNPREVSRIeMTGF2ZjYxLjcuMTAzc3PWY8CLY8WIPxadJJ828CZnyKFFo4dFTkNPREVSRIeUTGF2YzYxLjE5LjEwMSBsaWJ2cHhnyKFFo4hEVVJBVElPTkSHkzAwOjAwOjAyLjAwMDAwMDAwMAAfQ7Z1QRDngQCj1oEAAIAwBgCdASqgAFoAAEcIhYWIhYSIAgICdaoD+AP6AgbKlaYaqk13EOqpNdxDqqTXcQ6qk13EOqpNdxDeAP78KdH/4C8dTalf/AX//y/1ucFr/lxwo5iBAPoAEQIAARAQABgAGFgv9AAIgIEAAACjmIEB9AARAgABEBAAGAAYWC/0AAiAgQAAAKOYgQLuABECAAEQEAAYABhYL/QACICBAAAAo5iBA+gAEQIAARAQABgAGFgv9AAIgIEAAACjmIEE4gARAgABEBAAGAAYWC/0AAiAgQAAAKOYgQXcABECAAEQEAAYABhYL/QACICBAAAAo5eBBtYA8QEAARAQFGAAYWC/0AAiAgQAABxTu2uRu4+zgQC3iveBAfGCAaPwgQM=";
const caption="data:text/vtt;charset=utf-8,"+encodeURIComponent("WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nSilent blue test frame.\n");
const ready:InstructionalMediaState={kind:"ready",src:exampleVideo,captions:[{src:caption,language:"en",label:"English",default:true}]};
const meta={title:"03 Components/Instructional media",parameters:{layout:"padded"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;

function Example(){
 const [state,setState]=useState<InstructionalMediaState>({kind:"idle"});
 const [observation,setObservation]=useState("Not played");
 return <Stack className="max-w-2xl">
   <InstructionalMedia title="Example recording" state={state}
     onActivate={()=>setState(state.kind==="idle"?{kind:"error",message:"Example source could not be opened."}:ready)}
     onPlay={()=>setObservation("Playback started")}
     onEnded={()=>setObservation("Playback ended")}
     onError={()=>setState({kind:"error",message:"Recording could not be played."})}/>
   <Typography as="p" variant="body" role="status">{observation}</Typography>
   <Typography as="p" variant="caption" tone="muted">Playback does not record attendance or completion.</Typography>
 </Stack>;
}
export const ActivationAndPlayback:Story={render:()=> <Example/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvasElement.querySelector("video")).toBeNull();
 await userEvent.click(canvas.getByRole("button",{name:"Open recording"}));
 await expect(canvas.getByRole("alert")).toHaveTextContent("Example source could not be opened.");
 await userEvent.click(canvas.getByRole("button",{name:"Retry"}));
 const video=canvasElement.querySelector("video")!;
 await waitFor(()=>expect(video.readyState).toBeGreaterThanOrEqual(1));
 await expect(video.duration).toBeCloseTo(2);
 await expect(video.querySelector("track")).toHaveAttribute("srclang","en");
 await video.play();
 await waitFor(()=>expect(canvas.getByText("Playback started")).toBeVisible());
 await waitFor(()=>expect(canvas.getByText("Playback ended")).toBeVisible(),{timeout:6000});
}};
export const Loading:Story={render:()=> <InstructionalMedia title="Example recording" state={{kind:"loading"}} onActivate={()=>{}}/>};
export const Unavailable:Story={render:()=> <InstructionalMedia title="Example recording" state={{kind:"unavailable",message:"No recording is supplied for this lesson."}} onActivate={()=>{}}/>};
export const VisualReview:Story={render:()=> <InstructionalMedia title="Example recording" state={ready} onActivate={()=>{}}/>};
