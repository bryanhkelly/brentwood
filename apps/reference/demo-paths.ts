import type { Persona } from "./persona";
import { classPath, routes, siteLaunchPath } from "./routes";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { demoRegistrationPath } from "./ecosystem-state";

/** Guided demo entry points on the account gate. Each deep-links into a coherent fictional journey. */
export type DemoPath = {
  id: string;
  title: string;
  detail: string;
  minutes: string;
  persona: Persona;
  path: string;
};

export const demoPaths: readonly DemoPath[] = [
  {
    id: "blank-institution",
    title: "Blank institution",
    detail: "Create an organization, site, curriculum, program class, and learner registration.",
    minutes: "~15 min",
    persona: "siteHome",
    path: routes.organizations.path + "?create=organization",
  },
  {
    id: "distributed-class",
    title: "Distributed Class",
    detail: "National release through local registration, attendance, and evidence reporting.",
    minutes: "~10 min",
    persona: "intelligence",
    path: "/deployments/network-local",
  },
  {
    id: "independent-educator",
    title: "Independent educator",
    detail: "Faculty agreement, authored curriculum, class proposal, and marketplace licensing.",
    minutes: "~12 min",
    persona: "practice",
    path: routes.practice.path,
  },
  {
    id: "guardian-family",
    title: "Guardian and family",
    detail: "Family workspace, permissions, and registrar-assisted changes.",
    minutes: "~8 min",
    persona: "family",
    path: routes.family.path,
  },
  {
    id: "learner-pilot",
    title: "Digital skills learner",
    detail: "Class experience, assignments, and completion evidence.",
    minutes: "~5 min",
    persona: "dashboard",
    path: classPath(pilotClass.id),
  },
  {
    id: "launch-studio",
    title: "Launch Studio",
    detail: "Site planning conversation, readiness, and website publication for the community center.",
    minutes: "~10 min",
    persona: "siteHome",
    path: siteLaunchPath("center", "community", "overview"),
  },
  {
    id: "public-registration",
    title: "Public class registration",
    detail: "Discover a national offering and register as an adult learner.",
    minutes: "~5 min",
    persona: "adult",
    path: demoRegistrationPath("demo-after-school"),
  },
];

export function demoPathForId(id: string) {
  return demoPaths.find((item) => item.id === id);
}
