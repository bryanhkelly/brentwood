export const routes = {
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
