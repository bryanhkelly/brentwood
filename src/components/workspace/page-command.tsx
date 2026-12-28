import { Notice } from "./notice";

/** Caller-observed command lifecycle for a page action. The page shows the
 * state; the application owns the request, retry identity and readback. */
export type PageCommandState = { kind: "idle" | "pending" } | { kind: "accepted" | "failed"; detail: string };

/** Accepted and failed command feedback. Not a public export. */
export function PageCommandNotice({ state }: { state: PageCommandState }) {
  if (state.kind === "accepted")
    return (
      <Notice tone="success" announcement="polite">
        {state.detail}
      </Notice>
    );
  if (state.kind === "failed")
    return (
      <Notice tone="danger" announcement="assertive">
        {state.detail}
      </Notice>
    );
  return null;
}
