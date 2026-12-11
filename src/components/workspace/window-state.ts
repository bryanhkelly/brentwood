type Pending = { kind: "loading" } | { kind: "restricted" | "error"; message: string };

/** A window of authorized records, as the owning reader reports it. */
export type WindowState<T> = { kind: "ready"; rows: readonly T[]; partial?: string } | Pending;

/** One authorized value, as the owning reader reports it. */
export type ValueState<T> = { kind: "ready"; value: T; partial?: string } | Pending;

/** The one mapping from a reported state to what QueryState and DirectoryTable present before content. */
export function queryProps(state: Pending | { kind: "ready" | "none" }, loading: string) {
  return {
    restricted: state.kind === "restricted" ? state.message : undefined,
    loading: state.kind === "loading" ? loading : undefined,
    error: state.kind === "error" ? state.message : undefined,
  };
}
