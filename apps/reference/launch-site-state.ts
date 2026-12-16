import { initialLaunch, restoreLaunch, type LaunchSnapshot } from "../../src/reference/fixtures/site-launch-state.ts";
import type { PilotState } from "./state";

export function launchForSite(state: PilotState, siteId: string, websitePublished: boolean): LaunchSnapshot {
  if (siteId === "center") return state.launch;
  const raw = state.siteLaunches[siteId];
  if (raw) return restoreLaunch(raw, websitePublished);
  const site = state.institutions.sites.find((row) => row.id === siteId);
  return { ...initialLaunch, savedName: site?.name?.trim() || "" };
}

export function setLaunchForSite(state: PilotState, siteId: string, launch: LaunchSnapshot): PilotState {
  if (siteId === "center") return { ...state, launch };
  return { ...state, siteLaunches: { ...state.siteLaunches, [siteId]: launch } };
}

export function restoreSiteLaunches(raw: unknown, _centerLaunch: LaunchSnapshot): Record<string, LaunchSnapshot> {
  if (!raw || typeof raw !== "object") return {};
  const entries = Object.entries(raw as Record<string, unknown>).filter(
    ([key, value]) => key !== "center" && key.length <= 80 && value && typeof value === "object",
  );
  return Object.fromEntries(entries.map(([siteId, value]) => [siteId, restoreLaunch(value, false)]));
}
