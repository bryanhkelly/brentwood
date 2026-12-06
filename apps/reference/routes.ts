export const routes = {
  dashboard: { path: "/", catalogId: "learner.dashboard", label: "Home", icon: "home" },
  learning: { path: "/learning", catalogId: "learner.my-learning", label: "My classes", icon: "class" },
  class: { path: "/learning/classes/:classId", catalogId: "learner.class", label: "Class", icon: "class" },
} as const;

export function classPath(id: string) {
  return routes.class.path.replace(":classId", encodeURIComponent(id));
}

export function resolveRoute(path: string) {
  if (path === routes.dashboard.path) return { kind: "dashboard" } as const;
  if (path === routes.learning.path) return { kind: "learning" } as const;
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
