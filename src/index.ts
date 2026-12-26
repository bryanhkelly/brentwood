/** In-repo aggregate of every published entry point, including pages.
 * The published root re-exports only the four layer entries. New consumers import
 * @becomuna/brentwood/core, /patterns, /pages, /domain or /analytics instead. */
export * from "./entries/core";
export * from "./entries/patterns";
export * from "./entries/pages";
export * from "./entries/domain";
export * from "./entries/analytics";
