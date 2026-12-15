import { referenceStorage } from "./reference-storage";
import { useState } from "react";
import {
  GuidedExperience,
  initialGuidedExperienceState,
  selectGuidanceSuggestion,
  type GuideDefinition,
  type GuidedExperienceState,
  type GuidanceLevel,
} from "@becomuna/brentwood";
import type { Persona } from "./persona";
import { routes } from "./routes";
import type { PilotState } from "./state";

const prefix = "brentwood-reference:guidance:";
const announcement = {
  id: "guided-experiences-v1",
  title: "Introducing Help & learning",
  description:
    "Find workspace tours and product updates inside Ask. Choose which suggestions you want to see, or turn them all off.",
};

const roleSteps: Record<Persona, readonly [string, string]> = {
  adult: ["Continue learning", "Open My Learning to see your personal learning history."],
  olderAdult: ["Continue learning", "Open My Learning to see your personal learning history."],
  dashboard: ["Find your classes", "Open My learning to resume a class, review sessions and track your progress."],
  family: [
    "Review family progress",
    "Open family records to review learning progress and available student information.",
  ],
  teaching: ["Manage your class", "Open your teaching workspace to review assignments, attendance and class activity."],
  practice: [
    "Build your educator practice",
    "Use curriculum and offerings to prepare learning content and publish your classes.",
  ],
  facilitation: ["Prepare a session", "Open the session workspace to support classroom delivery and participation."],
  registrar: ["Manage enrollment", "Open enrollment to review applications and register eligible learners."],
  siteHome: [
    "Prepare your learning site",
    "Open Launch Studio to establish your site, prepare your offerings and review launch readiness.",
  ],
  shcuExecutive: ["Review SHCU activity", "Open Intelligence to review participation and learning evidence."],
  intelligence: [
    "Explore community impact",
    "Use geography, funding, impact and reports to understand your network's outcomes.",
  ],
  platform: [
    "Manage the platform",
    "Use the platform workspace to review organizations and operational administration.",
  ],
};

const destinations: Record<Persona, string> = {
  adult: routes.learning.path,
  olderAdult: routes.learning.path,
  dashboard: routes.learning.path,
  family: routes.familyRecords.path,
  teaching: routes.staffAttendance.path,
  practice: routes.educatorCurriculum.path,
  facilitation: routes.liveRoom.path,
  registrar: routes.enrollment.path,
  siteHome: routes.launch.path,
  shcuExecutive: routes.scopedReporting.path,
  intelligence: routes.reports.path,
  platform: routes.platform.path,
};

export function guideFor(persona: Persona, pilot: PilotState): GuideDefinition {
  if (persona === "siteHome" && !pilot.launch.opened) {
    return {
      id: "site-launch-workflow",
      version: 1,
      title: "Launch your learning center",
      steps: [
        {
          title: "Establish your site",
          description: "Save the learning center name in Launch Studio.",
          anchorId: "navigation:" + routes.launch.path,
          href: "#" + routes.launch.path,
          completed: Boolean(pilot.launch.savedName.trim()),
        },
        {
          title: "Publish the public website",
          description: "Prepare, approve and publish the website in Website & Brand.",
          anchorId: "website-brand.publish",
          href: "#" + routes.websiteBrand.path,
          completed: pilot.website.published !== null,
        },
        {
          title: "Open registration",
          description: "Complete launch readiness and open enrollment. The guide checks the recorded scenario state.",
          anchorId: "navigation:" + routes.launch.path,
          href: "#" + routes.launch.path,
          completed: pilot.launch.enrollment,
        },
      ],
    };
  }
  const [title, description] =
    persona === "siteHome"
      ? ["Manage your site", "Open Operations to manage the established site."]
      : roleSteps[persona];
  const destination = persona === "siteHome" ? routes.site.path : destinations[persona];
  return {
    id: persona + "-welcome",
    version: 1,
    title: "Explore your workspace",
    steps: [
      {
        title: "Welcome",
        description: "The workspace navigation provides access to the tools available for your current role.",
      },
      {
        title,
        description,
        anchorId: "navigation:" + destination,
        href: "#" + destination,
      },
      {
        title: "Make it yours",
        description:
          "Open your account menu to manage personal preferences. Return to Ask whenever you want to replay a tour or read an update.",
      },
    ],
  };
}

function guideLibrary(persona: Persona, pilot: PilotState): GuideDefinition[] {
  const main = guideFor(persona, pilot);
  const [title, description] =
    persona === "siteHome" && pilot.launch.opened
      ? ["Manage your site", "Open Operations to manage the established site."]
      : roleSteps[persona];
  const destination = persona === "siteHome" && pilot.launch.opened ? routes.site.path : destinations[persona];
  return [
    main,
    {
      id: persona + "-workspace-task",
      version: 1,
      title,
      steps: [
        { title: "Find the workspace", description, anchorId: "navigation:" + destination, href: "#" + destination },
        {
          title: "Work at your own pace",
          description:
            "Use the workspace controls to review available information. Return to Ask for further guidance.",
        },
      ],
    },
  ];
}

function readState(key: string, preferenceKey: string, announcementKey: string, steps: number): GuidedExperienceState {
  try {
    const value: unknown = JSON.parse(referenceStorage.local.getItem(key) ?? "null");
    const preferences: unknown = JSON.parse(referenceStorage.local.getItem(preferenceKey) ?? "null");
    const data = (value && typeof value === "object" ? value : {}) as Partial<GuidedExperienceState>;
    const settings = (
      preferences && typeof preferences === "object" ? preferences : {}
    ) as Partial<GuidedExperienceState>;
    return {
      showTours: settings.showTours !== false,
      showAnnouncements: settings.showAnnouncements !== false,
      step:
        typeof data.step === "number" && Number.isInteger(data.step) && data.step >= 0 && data.step < steps
          ? data.step
          : 0,
      completed: data.completed === true,
      dismissed: data.dismissed === true,
      announcementRead: referenceStorage.local.getItem(announcementKey) === "read",
    };
  } catch {
    return { ...initialGuidedExperienceState };
  }
}

/** A demo reset affects synthetic guide history and preferences, not other browser data. */
export function resetReferenceGuidance() {
  sessionFallback = null;
  try {
    referenceStorage.session.removeItem(prefix + "session");
  } catch {
    // The in-memory suggestion is reset independently.
  }
  try {
    for (const key of referenceStorage.local.keys()) {
      if (key.startsWith(prefix)) referenceStorage.local.removeItem(key);
    }
  } catch {
    // The reference remains usable when browser storage is unavailable.
  }
}

let sessionFallback: string | null = null;

function claimSuggestion(
  persona: Persona,
  state: GuidedExperienceState,
  level: GuidanceLevel,
): "tour" | "announcement" | "none" {
  const candidate = selectGuidanceSuggestion(state, level);
  if (candidate === "none") return "none";
  const requested = persona + ":" + candidate;
  let claimed = sessionFallback;
  try {
    claimed = referenceStorage.session.getItem(prefix + "session") ?? claimed;
    if (!claimed) referenceStorage.session.setItem(prefix + "session", requested);
  } catch {
    // A single in-memory suggestion remains available.
  }
  sessionFallback = claimed ?? requested;
  return sessionFallback === requested ? candidate : "none";
}

export function ReferenceGuidance({
  persona,
  suggest,
  path,
  pilot,
  level: savedLevel,
  onLevelChange,
  settingsHref,
  panelTarget,
  embedded,
  onExit,
}: {
  persona: Persona;
  suggest: boolean;
  path: string;
  pilot: PilotState;
  level?: string;
  onLevelChange: (level: GuidanceLevel) => void;
  settingsHref: string;
  panelTarget: HTMLElement | null;
  embedded?: boolean;
  onExit?: () => void;
}) {
  const library = guideLibrary(persona, pilot);
  const [selected, setSelected] = useState(library[0]!.id);
  const guide = library.find((item) => item.id === selected) ?? library[0]!;
  const key = prefix + guide.id + ":" + guide.version;
  const preferenceKey = prefix + persona + ":preferences";
  const announcementKey = prefix + persona + ":announcement:" + announcement.id;
  const [state, setState] = useState(() => readState(key, preferenceKey, announcementKey, guide.steps.length));
  const level = savedLevel === "Off" || savedLevel === "Minimal" || savedLevel === "Enhanced" ? savedLevel : "Standard";
  const [suggestion] = useState(() => claimSuggestion(persona, state, level));
  return (
    <GuidedExperience
      path={path}
      panelTarget={panelTarget}
      embedded={embedded}
      onExit={onExit}
      guide={guide}
      library={library}
      onGuideSelect={(id) => {
        const next = library.find((item) => item.id === id);
        if (!next || next.id === selected) return;
        setSelected(id);
        setState({
          ...readState(prefix + next.id + ":" + next.version, preferenceKey, announcementKey, next.steps.length),
          showTours: state.showTours,
          showAnnouncements: state.showAnnouncements,
          announcementRead: state.announcementRead,
        });
      }}
      announcement={announcement}
      state={state}
      suggest={suggest}
      suggestion={suggestion}
      level={level}
      onLevelChange={onLevelChange}
      settingsHref={settingsHref}
      onChange={(next) => {
        setState(next);
        try {
          referenceStorage.local.setItem(
            preferenceKey,
            JSON.stringify({ showTours: next.showTours, showAnnouncements: next.showAnnouncements }),
          );
          referenceStorage.local.setItem(
            key,
            JSON.stringify({ step: next.step, completed: next.completed, dismissed: next.dismissed }),
          );
          if (next.announcementRead) referenceStorage.local.setItem(announcementKey, "read");
        } catch {
          // Preferences still apply during this session.
        }
      }}
    />
  );
}
