import type { InstructionalMediaState } from "../../index";

// Original two-second silent blue-frame WebM generated for this story with
// FFmpeg lavfi color, 160x90, 4 fps, libvpx. No network or copyrighted lesson.
const exampleVideo =
  "data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAALPEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggEjTbuMU6uEHFO7a1OsggK57AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjEuNy4xMDNXQYxMYXZmNjEuNy4xMDNEiYhAn0AAAAAAABZUrmvIrgEAAAAAAAA/14EBc8WIPxadJJ828CacgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4QO5rKA4JCwgaC6gVqagQJVsIRVuYEBElTDZ/tzc59jwIBnyJlFo4dFTkNPREVSRIeMTGF2ZjYxLjcuMTAzc3PWY8CLY8WIPxadJJ828CZnyKFFo4dFTkNPREVSRIeUTGF2YzYxLjE5LjEwMSBsaWJ2cHhnyKFFo4hEVVJBVElPTkSHkzAwOjAwOjAyLjAwMDAwMDAwMAAfQ7Z1QRDngQCj1oEAAIAwBgCdASqgAFoAAEcIhYWIhYSIAgICdaoD+AP6AgbKlaYaqk13EOqpNdxDqqTXcQ6qk13EOqpNdxDeAP78KdH/4C8dTalf/AX//y/1ucFr/lxwo5iBAPoAEQIAARAQABgAGFgv9AAIgIEAAACjmIEB9AARAgABEBAAGAAYWC/0AAiAgQAAAKOYgQLuABECAAEQEAAYABhYL/QACICBAAAAo5iBA+gAEQIAARAQABgAGFgv9AAIgIEAAACjmIEE4gARAgABEBAAGAAYWC/0AAiAgQAAAKOYgQXcABECAAEQEAAYABhYL/QACICBAAAAo5eBBtYA8QEAARAQFGAAYWC/0AAiAgQAABxTu2uRu4+zgQC3iveBAfGCAaPwgQM=";
const caption =
  "data:text/vtt;charset=utf-8," +
  encodeURIComponent("WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nSilent blue test frame.\n");
export const exampleRecording: Extract<InstructionalMediaState, { kind: "ready" }> = {
  kind: "ready",
  src: exampleVideo,
  captions: [{ src: caption, language: "en", label: "English", default: true }],
};
