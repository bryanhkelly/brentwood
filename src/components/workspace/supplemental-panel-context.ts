import { createContext } from "react";

/** The shell owns a single supplemental dock. A contextual report may request
 * the slot without introducing another sidebar or competing with an active tool. */
export const SupplementalPanelContext = createContext<{
  target: HTMLDivElement | null;
  occupied: boolean;
  request: () => void;
} | null>(null);
