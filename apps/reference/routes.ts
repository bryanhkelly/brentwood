export const routes = {
  registrar: { path: "/registrar", catalogId: "administration.registrar", label: "Registrar", icon: "home" },
  siteHome: {
    path: "/site-overview",
    catalogId: "administration.site-dashboard",
    label: "Site overview",
    icon: "home",
  },
  organizations: {
    path: "/organizations",
    catalogId: "administration.organizations",
    label: "Organizations",
    icon: "organization",
  },
  organization: {
    path: "/organizations/community",
    catalogId: "administration.organization",
    label: "Organization",
    icon: "organization",
  },
  people: {
    path: "/organizations/community/people",
    catalogId: "administration.people",
    label: "People",
    icon: "people",
  },
  site: {
    path: "/organizations/community/sites/center",
    catalogId: "administration.site-profile",
    label: "Site profile",
    icon: "site",
  },
  programs: { path: "/programs", catalogId: "administration.programs", label: "Programs", icon: "program" },
  program: {
    path: "/programs/digital",
    catalogId: "administration.program-profile",
    label: "Program profile",
    icon: "program",
  },
  deployments: { path: "/deployments", catalogId: "administration.deployments", label: "Deployments", icon: "program" },
  deployment: {
    path: "/deployments/pilot",
    catalogId: "administration.deployment-detail",
    label: "Deployment",
    icon: "program",
  },
  classes: { path: "/classes", catalogId: "administration.classes", label: "Classes", icon: "class" },
  classRecord: {
    path: "/classes/digital",
    catalogId: "administration.class-record",
    label: "Class record",
    icon: "class",
  },
  enrollment: { path: "/enrollments", catalogId: "administration.enrollments", label: "Enrollment", icon: "people" },
  registration: { path: "/register/digital", catalogId: "shared.registration", label: "Registration", icon: "class" },
  assignments: { path: "/learning/assignments", catalogId: "learner.work", label: "Assignments", icon: "assessment" },
  grades: { path: "/learning/grades", catalogId: "learner.work", label: "Grades", icon: "assessment" },
  attendance: { path: "/learning/attendance", catalogId: "learner.records", label: "Attendance", icon: "calendar" },
  records: { path: "/learning/records", catalogId: "learner.records", label: "Transcripts", icon: "evidence" },
  reportCards: {
    path: "/learning/report-cards",
    catalogId: "learner.records",
    label: "Report cards",
    icon: "evidence",
  },
  credentials: { path: "/learning/credentials", catalogId: "learner.records", label: "Credentials", icon: "evidence" },
  familyRecords: { path: "/family/attendance", catalogId: "learner.records", label: "Attendance", icon: "calendar" },
  messages: { path: "/messages", catalogId: "shared.messages", label: "Messages", icon: "people" },
  notifications: {
    path: "/notifications",
    catalogId: "shared.notifications",
    label: "Notifications",
    icon: "notifications",
  },
  calendar: { path: "/calendar", catalogId: "shared.calendar", label: "Calendar", icon: "calendar" },
  event: {
    path: "/calendar/session/m3",
    catalogId: "administration.interest-events",
    label: "Session event",
    icon: "calendar",
  },
  launch: {
    path: "/organizations/community/sites/center/launch",
    catalogId: "administration.launch",
    label: "Launch Studio",
    icon: "settings",
  },
  dashboard: { path: "/", catalogId: "learner.dashboard", label: "Home", icon: "home" },
  learning: { path: "/learning", catalogId: "learner.my-learning", label: "My classes", icon: "class" },
  family: { path: "/family", catalogId: "guardian.dashboard", label: "Family overview", icon: "people" },
  teaching: { path: "/teaching", catalogId: "instruction.dashboard", label: "Teaching", icon: "home" },
  facilitation: { path: "/facilitation", catalogId: "instruction.dashboard", label: "Facilitation", icon: "home" },
  staffClass: { path: "/teaching/classes/:classId", catalogId: "instruction.class", label: "Class", icon: "class" },
  teacher: { path: "/people/:personId", catalogId: "shared.person-profile", label: "Instructor", icon: "people" },
  class: { path: "/learning/classes/:classId", catalogId: "learner.class", label: "Class", icon: "class" },
} as const;

export function classPath(id: string) {
  return routes.class.path.replace(":classId", encodeURIComponent(id));
}

export function resolveRoute(path: string) {
  if (path === routes.dashboard.path) return { kind: "dashboard" } as const;
  if (path === routes.learning.path) return { kind: "learning" } as const;
  if (path === routes.family.path) return { kind: "family" } as const;
  if (path === routes.teaching.path) return { kind: "teaching" } as const;
  if (path === routes.facilitation.path) return { kind: "facilitation" } as const;
  if (path === "/people/teacher") return { kind: "teacher" } as const;
  if (path === routes.registrar.path) return { kind: "registrar" } as const;
  if (path === routes.siteHome.path) return { kind: "siteHome" } as const;
  if (path === routes.organizations.path) return { kind: "organizations" } as const;
  if (path === routes.organization.path) return { kind: "organization" } as const;
  if (path === routes.people.path) return { kind: "people" } as const;
  if (path === routes.site.path) return { kind: "site" } as const;
  if (path === routes.programs.path) return { kind: "programs" } as const;
  if (path === routes.program.path) return { kind: "program" } as const;
  if (path === routes.deployments.path) return { kind: "deployments" } as const;
  if (path === routes.deployment.path) return { kind: "deployment" } as const;
  if (path === routes.classes.path) return { kind: "classes" } as const;
  if (path === routes.classRecord.path) return { kind: "classRecord" } as const;
  if (path === routes.enrollment.path) return { kind: "enrollment" } as const;
  if (path === routes.registration.path) return { kind: "registration" } as const;
  if (path === routes.assignments.path) return { kind: "assignments" } as const;
  if (path === routes.grades.path) return { kind: "grades" } as const;
  if (path === routes.attendance.path) return { kind: "attendance" } as const;
  if (path === routes.records.path) return { kind: "records" } as const;
  if (path === routes.reportCards.path) return { kind: "reportCards" } as const;
  if (path === routes.credentials.path) return { kind: "credentials" } as const;
  if (path === routes.familyRecords.path) return { kind: "familyRecords" } as const;
  if (path === routes.messages.path) return { kind: "messages" } as const;
  if (path === routes.notifications.path) return { kind: "notifications" } as const;
  if (path === routes.calendar.path) return { kind: "calendar" } as const;
  if (path === routes.event.path) return { kind: "event" } as const;
  if (path === routes.launch.path) return { kind: "launch" } as const;
  const staff = /^\/teaching\/classes\/([^/?]+)(?:\?mode=(instructor|facilitator))?$/.exec(path);
  if (staff) {
    try {
      return {
        kind: "staffClass",
        classId: decodeURIComponent(staff[1]!),
        mode: staff[2] === "facilitator" ? "facilitator" : "instructor",
      } as const;
    } catch {
      return { kind: "missing" } as const;
    }
  }
  const match = /^\/learning\/classes\/([^/]+)$/.exec(path);
  if (match) {
    try {
      return { kind: "class", classId: decodeURIComponent(match[1]!) } as const;
    } catch {
      // Malformed fragments are not valid destinations.
    }
  }
  return { kind: "missing" } as const;
}

export function staffClassPath(id: string, mode: "instructor" | "facilitator") {
  return routes.staffClass.path.replace(":classId", encodeURIComponent(id)) + "?mode=" + mode;
}
