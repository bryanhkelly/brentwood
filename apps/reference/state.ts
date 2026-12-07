import { pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";
import { activities, learners, meetings } from "../../src/reference/fixtures/pilot-teaching.ts";

import { initialProfessionalProfile, type ProfileVersion } from "../../src/reference/fixtures/pilot-profile.ts";

import {
  initialLaunch,
  initialWebsite,
  restoreLaunch,
  restoreWebsite,
  type LaunchSnapshot,
  type WebsiteSnapshot,
} from "../../src/reference/fixtures/site-launch-state.ts";

import {
  initialClassroom,
  restoreClassroom,
  type ClassroomProjection,
} from "../../src/reference/fixtures/classroom-state.ts";

export const storageKey = "brentwood-reference:pilot:v1";

export type PilotState = {
  classroom: ClassroomProjection;
  settings: { email: string; timezone: string };
  groupPermission: boolean;
  surveyOpen: boolean;
  surveyResponse: string;
  careStatus: "none" | "requested" | "reviewed";
  safeguardingReviewed: boolean;
  completionAwarded: boolean;
  tripApproved: boolean;
  schoolYearConfirmed: boolean;
  goLinkActive: boolean;
  enrichmentReviewed: boolean;
  completed: string[];
  notes: Record<string, string>;
  attendance: Record<string, string>;
  scores: Record<string, string>;
  applicantEnrolled: boolean;
  replies: string[];
  noticeRead: boolean;
  privateProfile: ProfileVersion;
  publicProfile: ProfileVersion;
  profileRevision: number;
  launch: LaunchSnapshot;
  website: WebsiteSnapshot;
};

export function initialState(): PilotState {
  return {
    classroom: initialClassroom,
    settings: { email: "office@example.org", timezone: "America/Los_Angeles" },
    groupPermission: false,
    surveyOpen: false,
    surveyResponse: "",
    careStatus: "none",
    safeguardingReviewed: false,
    completionAwarded: false,
    tripApproved: false,
    schoolYearConfirmed: false,
    goLinkActive: false,
    enrichmentReviewed: false,
    completed: ["intro"],
    notes: {},
    applicantEnrolled: false,
    replies: [],
    noticeRead: false,
    privateProfile: { ...initialProfessionalProfile },
    publicProfile: { ...initialProfessionalProfile },
    profileRevision: 1,
    launch: { ...initialLaunch },
    website: { ...initialWebsite, revisions: [], approved: [] },
    attendance: Object.fromEntries(
      learners.flatMap((row, index) => [
        [row.id + ":m1", index === 2 ? "late" : "present"],
        [row.id + ":m2", index === 3 ? "absent" : "present"],
      ]),
    ),
    scores: Object.fromEntries(
      learners.flatMap((row, index) => [
        [row.id + ":a1", String(18 - index)],
        [row.id + ":a2", index === 2 ? "0" : String(9 - index)],
      ]),
    ),
  };
}

export function restoreState(raw: string | null): PilotState {
  try {
    const value = JSON.parse(raw ?? "null");
    if (!value || !Array.isArray(value.completed) || !value.notes || typeof value.notes !== "object") {
      return initialState();
    }
    const ids = new Set(pilotLessons.map((item) => item.id));
    const completed = [
      ...new Set<string>(value.completed.filter((id: unknown) => typeof id === "string" && ids.has(id))),
    ];
    const notes = Object.fromEntries(
      Object.entries(value.notes).filter(([id, note]) => ids.has(id) && typeof note === "string"),
    ) as Record<string, string>;
    const baseline = initialState();
    const people = enrolledPeople({ applicantEnrolled: value.applicantEnrolled === true });
    const attendance = restoreCells(value.attendance, baseline.attendance, people, meetings, (v) =>
      ["", "present", "late", "absent"].includes(v),
    );
    const scores = restoreCells(
      value.scores,
      baseline.scores,
      people,
      activities,
      (v) => v === "" || (/^\d+(\.\d+)?$/.test(v) && Number(v) <= 20),
    );
    const website = restoreWebsite(value.website);
    return {
      classroom: restoreClassroom(value.classroom),
      settings: {
        email: typeof value.settings?.email === "string" ? value.settings.email : baseline.settings.email,
        timezone: ["America/Los_Angeles", "America/Chicago", "America/New_York"].includes(value.settings?.timezone)
          ? value.settings.timezone
          : baseline.settings.timezone,
      },
      groupPermission: value.groupPermission === true,
      surveyOpen: value.surveyOpen === true,
      surveyResponse: typeof value.surveyResponse === "string" ? value.surveyResponse.slice(0, 1000) : "",
      careStatus: value.careStatus === "requested" || value.careStatus === "reviewed" ? value.careStatus : "none",
      safeguardingReviewed: value.safeguardingReviewed === true,
      completionAwarded: value.completionAwarded === true && completed.length === pilotLessons.length,
      tripApproved: value.tripApproved === true,
      schoolYearConfirmed: value.schoolYearConfirmed === true,
      goLinkActive: value.goLinkActive === true && website.published !== null,
      enrichmentReviewed: value.enrichmentReviewed === true,
      completed,
      website,
      launch: restoreLaunch(value.launch, website.published !== null),
      notes,
      attendance,
      scores,
      applicantEnrolled: value.applicantEnrolled === true,
      replies: Array.isArray(value.replies) ? value.replies.filter((v: unknown) => typeof v === "string") : [],
      noticeRead: value.noticeRead === true,
      privateProfile: restoreProfile(value.privateProfile),
      publicProfile: restoreProfile(value.publicProfile),
      profileRevision:
        Number.isSafeInteger(value.profileRevision) && value.profileRevision > 0 ? value.profileRevision : 1,
    };
  } catch {
    return initialState();
  }
}

export function completeActivity(state: PilotState, id: string): PilotState {
  if (!pilotLessons.some((item) => item.id === id) || state.completed.includes(id)) return state;
  return { ...state, completed: [...state.completed, id] };
}

export function saveNote(state: PilotState, id: string, note: string): PilotState {
  if (!pilotLessons.some((item) => item.id === id)) return state;
  return { ...state, notes: { ...state.notes, [id]: note } };
}

export function progress(state: PilotState) {
  return { value: state.completed.length, max: pilotLessons.length };
}

function restoreCells(
  value: unknown,
  fallback: Record<string, string>,
  people: readonly { id: string }[],
  columns: readonly { id: string }[],
  valid: (value: string) => boolean,
) {
  if (!value || typeof value !== "object") return fallback;
  const keys = new Set(people.flatMap((row) => columns.map((column) => row.id + ":" + column.id)));
  const entries = Object.entries(value).filter(
    ([key, cell]) => keys.has(key) && typeof cell === "string" && valid(cell),
  );
  return { ...fallback, ...Object.fromEntries(entries) } as Record<string, string>;
}

export function attendanceFor(state: PilotState, learnerId: string) {
  const values = meetings.map((meeting) => state.attendance[learnerId + ":" + meeting.id]);
  return {
    attended: values.filter((value) => value === "present" || value === "late").length,
    recorded: values.filter(Boolean).length,
  };
}

export const applicant = { id: "applicant", label: "Morgan Chen", detail: "Adult learner" };

export function enrolledPeople(state: Pick<PilotState, "applicantEnrolled">) {
  return state.applicantEnrolled ? [...learners, applicant] : learners;
}

function restoreProfile(value: unknown): ProfileVersion {
  if (!value || typeof value !== "object") return { ...initialProfessionalProfile };
  const v = value as Partial<ProfileVersion>;
  if (
    typeof v.displayName !== "string" ||
    !v.displayName.trim() ||
    v.displayName.length > 200 ||
    typeof v.title !== "string" ||
    !v.title.trim() ||
    v.title.length > 200 ||
    typeof v.biography !== "string" ||
    v.biography.length > 4000 ||
    typeof v.expertise !== "string"
  ) {
    return { ...initialProfessionalProfile };
  }
  const topics = v.expertise
    .split("\n")
    .map((topic) => topic.trim())
    .filter(Boolean);
  if (topics.length > 20 || topics.some((topic) => topic.length > 100)) return { ...initialProfessionalProfile };
  return { displayName: v.displayName, title: v.title, biography: v.biography, expertise: v.expertise };
}

export function saveProfile(state: PilotState, profile: ProfileVersion): PilotState {
  return { ...state, privateProfile: restoreProfile(profile), profileRevision: state.profileRevision + 1 };
}

export function publishProfile(state: PilotState): PilotState {
  return { ...state, publicProfile: { ...state.privateProfile } };
}

export function instructorFor(state: PilotState) {
  return { id: "teacher", name: state.publicProfile.displayName, detail: state.publicProfile.title };
}

export function siteProjection(state: PilotState) {
  const enrolled = enrolledPeople(state).length;
  return {
    organization: "Community Learning Network",
    site: state.launch.savedName || "Community Learning Center",
    capacity: 24,
    enrolled,
    available: Math.max(0, 24 - enrolled),
    registrationOpen: state.launch.enrollment,
  };
}

export function credentialProjection(state: PilotState) {
  return state.completionAwarded && pilotLessons.every((lesson) => state.completed.includes(lesson.id))
    ? [
        {
          id: "digital-completion",
          title: "AI & Digital Skills",
          period: "December 2026",
          detail: "Noncredit workshop completion",
          status: { label: "Confirmed", tone: "success" as const },
        },
      ]
    : [];
}
