import { useState } from "react";
import {
  GuidedExperience,
  initialGuidedExperienceState,
  type GuideDefinition,
  type GuidedExperienceState,
} from "@becomuna/brentwood";
import type { Persona } from "./persona";

const prefix = "brentwood-reference:guidance:";
const announcement = {
  id: "guided-experiences-v1",
  title: "Introducing Help & learning",
  description: "Find workspace tours and product updates in the application header. Choose which suggestions you want to see, or turn them all off.",
};

const roleSteps: Record<Persona, readonly [string, string]> = {
  dashboard: ["Find your classes", "Open My learning to resume a class, review sessions and track your progress."],
  family: ["Review family progress", "Open family records to review learning progress and available student information."],
  teaching: ["Manage your class", "Open your teaching workspace to review assignments, attendance and class activity."],
  practice: ["Build your educator practice", "Use curriculum and offerings to prepare learning content and publish your classes."],
  facilitation: ["Prepare a session", "Open the session workspace to support classroom delivery and participation."],
  registrar: ["Manage enrollment", "Open enrollment to review applications and register eligible learners."],
  siteHome: ["Prepare your learning site", "Open Launch Studio to establish your site, prepare your offerings and review launch readiness."],
  intelligence: ["Explore community impact", "Use geography, funding, impact and reports to understand your network's outcomes."],
  platform: ["Manage the platform", "Use the platform workspace to review organizations and operational administration."],
};

function guideFor(persona: Persona): GuideDefinition {
  const [title, description] = roleSteps[persona];
  return {
    id: persona + "-welcome",
    version: 1,
    title: "Explore your workspace",
    steps: [
      { title: "Welcome", description: "The workspace navigation provides access to the tools available for your current role." },
      { title, description },
      { title: "Make it yours", description: "Open your account menu to manage personal preferences. Return to Help & learning whenever you want to replay a tour or read an update." },
    ],
  };
}

function readState(key: string, preferenceKey: string, announcementKey: string, steps: number): GuidedExperienceState {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    const preferences: unknown = JSON.parse(localStorage.getItem(preferenceKey) ?? "null");
    const data = (value && typeof value === "object" ? value : {}) as Partial<GuidedExperienceState>;
    const settings = (preferences && typeof preferences === "object" ? preferences : {}) as Partial<GuidedExperienceState>;
    return {
      showTours: settings.showTours !== false,
      showAnnouncements: settings.showAnnouncements !== false,
      step: typeof data.step === "number" && Number.isInteger(data.step) && data.step >= 0 && data.step < steps ? data.step : 0,
      completed: data.completed === true,
      dismissed: data.dismissed === true,
      announcementRead: localStorage.getItem(announcementKey) === "read",
    };
  } catch {
    return { ...initialGuidedExperienceState };
  }
}

/** A demo reset affects synthetic guide history and preferences, not other browser data. */
export function resetReferenceGuidance() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(prefix)) localStorage.removeItem(key);
    }
  } catch {
    // The reference remains usable when browser storage is unavailable.
  }
}

export function ReferenceGuidance({ persona, suggest }: { persona: Persona; suggest: boolean }) {
  const guide = guideFor(persona);
  const key = prefix + guide.id + ":" + guide.version;
  const preferenceKey = prefix + persona + ":preferences";
  const announcementKey = prefix + persona + ":announcement:" + announcement.id;
  const [state, setState] = useState(() => readState(key, preferenceKey, announcementKey, guide.steps.length));
  return (
    <GuidedExperience
      guide={guide}
      announcement={announcement}
      state={state}
      suggest={suggest}
      onChange={(next) => {
        setState(next);
        try {
          localStorage.setItem(preferenceKey, JSON.stringify({ showTours: next.showTours, showAnnouncements: next.showAnnouncements }));
          localStorage.setItem(key, JSON.stringify({ step: next.step, completed: next.completed, dismissed: next.dismissed }));
          if (next.announcementRead) localStorage.setItem(announcementKey, "read");
        } catch {
          // Preferences still apply during this session.
        }
      }}
    />
  );
}
