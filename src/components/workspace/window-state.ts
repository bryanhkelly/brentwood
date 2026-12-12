import type { ReactNode } from "react";
import type { SkeletonKind } from "../ui/skeleton";
import type { QueryViewState } from "./query-state";

type Pending = { kind: "loading" } | { kind: "restricted" | "error"; message: string };
type Ready = { kind: "ready"; partial?: string } | { kind: "none"; partial?: string };

/** A window of authorized records, as the owning reader reports it. */
export type WindowState<T> = { kind: "ready"; rows: readonly T[]; partial?: string } | Pending;

/** One authorized value, as the owning reader reports it. */
export type ValueState<T> = { kind: "ready"; value: T; partial?: string } | Pending;

/** Translate the loading/error props retained by existing page contracts into the canonical state. */
export function pageQueryProps(
  loading: unknown,
  error: ReactNode,
  message: ReactNode,
  skeleton?: SkeletonKind,
  onRetry?: () => void,
  isEmpty = false,
): { state: QueryViewState; onRetry?: () => void } {
  return {
    onRetry,
    state: loading
      ? { kind: "loading", message, skeleton }
      : error
        ? { kind: "error", message: error }
        : { kind: "ready", isEmpty },
  };
}

/** The one mapping from an owner-reported state to the canonical presentation contract. */
export function queryProps(
  state: Pending | Ready,
  loading: string,
  isEmpty = false,
  onRetry?: () => void,
): { state: QueryViewState; onRetry?: () => void } {
  if (state.kind === "ready" || state.kind === "none") {
    return {
      onRetry,
      state: {
        kind: "ready",
        isEmpty,
        retained: "partial" in state && state.partial ? { kind: "partial", detail: state.partial } : undefined,
      },
    };
  }
  return { onRetry, state: { kind: state.kind, message: state.kind === "loading" ? loading : state.message } };
}
