/** A new destination is distinct from a local view/filter change. */
export function pageArrivalKey(path: string) {
  const [pathname, query] = path.split("?", 2);
  const params = new URLSearchParams(query);
  // These parameters select a different record or lesson on otherwise shared routes.
  const identity = ["record", "program", "review", "assignment", "learner", "lesson"]
    .filter((name) => params.has(name))
    .map((name) => [name, params.get(name)]);
  return JSON.stringify([pathname, identity]);
}
