import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { Popover } from "../ui/popover";
import { Typography } from "../ui/typography";
import {
  FeatureAnnouncement,
  GuidancePanel,
  GuidancePreferences,
  HelpLauncher,
  TeachingCallout,
} from "./guidance-patterns";
import { DeferredContent } from "./deferred-feature-boundary";

export type GuideDefinition = {
  id: string;
  version: number;
  title: string;
  steps: readonly {
    title: string;
    description: string;
    anchorId?: string;
    href?: string;
    /** Present only when the owning application observes actual task completion. */
    completed?: boolean;
  }[];
};

export type GuideAnnouncement = { id: string; title: string; description: string };

export type GuidedExperienceState = {
  showTours: boolean;
  showAnnouncements: boolean;
  step: number;
  completed: boolean;
  dismissed: boolean;
  announcementRead: boolean;
};

export const initialGuidedExperienceState: GuidedExperienceState = {
  showTours: true,
  showAnnouncements: true,
  step: 0,
  completed: false,
  dismissed: false,
  announcementRead: false,
};

export type GuidanceLevel = "Enhanced" | "Standard" | "Minimal" | "Off";

/** Select a single optional suggestion. The host owns safe-route and session eligibility. */
export function selectGuidanceSuggestion(
  state: GuidedExperienceState,
  level: GuidanceLevel,
): "tour" | "announcement" | "none" {
  if (level === "Off") return "none";
  if (level !== "Minimal" && state.showTours && !state.completed && !state.dismissed) return "tour";
  if (state.showAnnouncements && !state.announcementRead) return "announcement";
  return "none";
}

export type GuidedExperienceProps = {
  guide: GuideDefinition;
  /** Available guides supplied by the host; selection preserves independent guide history. */
  library?: readonly GuideDefinition[];
  onGuideSelect?: (id: string) => void;
  announcement?: GuideAnnouncement;
  state: GuidedExperienceState;
  onChange: (next: GuidedExperienceState) => void;
  suggest?: boolean;
  level?: GuidanceLevel;
  onLevelChange?: (level: GuidanceLevel) => void;
  suggestion?: "tour" | "announcement" | "none";
  settingsHref?: string;
  /** Optional shell-owned dock; the default renders inline. */
  panelTarget?: HTMLElement | null;
  /** Route identity changes close only the contextual callout, not the learning panel. */
  path?: string;
  /** Embed the help library inside another workspace without another launcher. */
  embedded?: boolean;
  onExit?: () => void;
};

const loadContent = () => import("./guided-experience-content");

// Keep shared controls in the initial graph, as with the existing deferred editor and feed.
const controls = {
  Button,
  Field,
  Input,
  Inline,
  Stack,
  Surface,
  Link,
  Popover,
  Typography,
  FeatureAnnouncement,
  GuidancePanel,
  GuidancePreferences,
  HelpLauncher,
  TeachingCallout,
};

/** Optional, nonmodal guidance. The host owns persistence, targeting and task evidence. */
export function GuidedExperience(props: GuidedExperienceProps) {
  return <DeferredContent load={loadContent} props={{ ...props, controls }} />;
}
