import type { DirectorySort } from "@becomuna/brentwood";

const defaultIds = ["name", "role", "scope", "status"];
type Width = "compact" | "standard" | "wide";
type Filter = "" | "all" | "learners" | "staff";
type View = {
  query: string;
  filter: Filter;
  columns: readonly string[];
  widths: Readonly<Record<string, Width>>;
  sort: readonly DirectorySort[];
  pinned?: string;
};
type NamedView = { id: string; label: string; view: View };
export type PeoplePreferences = View & { selected: string; saved: readonly NamedView[] };

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}
function restoreView(raw: unknown, ids: readonly string[]): View {
  const value = object(raw);
  const columns = Array.isArray(value.columns)
    ? [...new Set(value.columns.filter((id): id is string => typeof id === "string" && ids.includes(id)))]
    : [...ids];
  if (!columns.includes("name")) columns.unshift("name");
  const widths: Record<string, Width> = {};
  for (const [id, width] of Object.entries(object(value.widths))) {
    if (ids.includes(id) && (width === "compact" || width === "standard" || width === "wide")) widths[id] = width;
  }
  const sort: DirectorySort[] = [];
  if (Array.isArray(value.sort)) {
    for (const candidate of value.sort) {
      const { column, direction } = object(candidate);
      if (
        typeof column === "string" &&
        ids.includes(column) &&
        (direction === "ascending" || direction === "descending") &&
        !sort.some((item) => item.column === column)
      ) {
        sort.push({ column, direction });
      }
    }
  }
  const filter = value.filter === "all" || value.filter === "learners" || value.filter === "staff" ? value.filter : "";
  return {
    query: typeof value.query === "string" ? value.query.slice(0, 160) : "",
    filter,
    columns,
    widths,
    ...(typeof value.pinned === "string" && columns.includes(value.pinned) ? { pinned: value.pinned } : {}),
    sort: sort.length ? sort : [{ column: "name", direction: "ascending" }],
  };
}
export function restorePeoplePreferences(
  raw: string | undefined,
  ids: readonly string[] = defaultIds,
): PeoplePreferences {
  let value: Record<string, unknown> = {};
  try {
    value = object(JSON.parse(raw ?? "{}"));
  } catch {
    // Ignore malformed browser-local settings.
  }
  const saved: NamedView[] = [];
  if (Array.isArray(value.saved)) {
    for (const candidate of value.saved.slice(0, 12)) {
      const item = object(candidate);
      if (
        typeof item.id === "string" &&
        /^view-[a-z0-9-]{1,80}$/.test(item.id) &&
        typeof item.label === "string" &&
        item.label.trim() &&
        !saved.some((view) => view.id === item.id)
      ) {
        saved.push({ id: item.id, label: item.label.trim().slice(0, 60), view: restoreView(item.view, ids) });
      }
    }
  }
  const view = restoreView(value, ids);
  const selected =
    typeof value.selected === "string" && saved.some((item) => item.id === value.selected)
      ? value.selected
      : view.filter;
  return { ...view, selected, saved };
}
export function choosePeopleView(previous: PeoplePreferences, id: string): PeoplePreferences {
  const saved = previous.saved.find((item) => item.id === id);
  if (saved) return { ...previous, ...saved.view, selected: id };
  if (id === "" || id === "all" || id === "learners" || id === "staff") {
    return { ...previous, filter: id, selected: id, query: "" };
  }
  return previous;
}
export function savePeopleView(
  previous: PeoplePreferences,
  id: string,
  label: string,
  ids: readonly string[] = defaultIds,
): PeoplePreferences {
  if (!/^view-[a-z0-9-]{1,80}$/.test(id) || !label.trim() || previous.saved.some((item) => item.id === id)) {
    return previous;
  }
  const view = restoreView(previous, ids);
  return {
    ...previous,
    selected: id,
    saved: [{ id, label: label.trim().slice(0, 60), view }, ...previous.saved].slice(0, 12),
  };
}
