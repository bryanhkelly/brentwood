import { createContext, type ReactNode } from "react";

/** Caller supplies authorized Home presentation; the library does not select campaigns. */
export type HomePresentation = {
  greeting: string;
  date: string;
  wallpaper: boolean;
  editorial?: ReactNode;
  intelligence?: ReactNode;
  /** Authorized compact calendar for dashboard compositions. */
  calendar?: ReactNode;
};

export const HomePresentationContext = createContext<HomePresentation | undefined>(undefined);
