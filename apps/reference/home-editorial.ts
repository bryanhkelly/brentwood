import type { EditorialFeatureItem } from "@becomuna/brentwood";
import type { PilotState } from "./state.ts";
import type { Persona } from "./persona.ts";

function localStamp(now: string, zone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(now))
      .map((part) => [part.type, part.value]),
  );
  return parts.year + "-" + parts.month + "-" + parts.day + "T" + parts.hour + ":" + parts.minute;
}

/** Fictional platform editorial calendar; does not infer personal cultural or religious identity. */
export function homeEditorial(
  persona: Persona,
  state: PilotState,
  values: Record<string, string>,
  now: string,
): EditorialFeatureItem[] {
  if (values.homeEditorial === "Hide") return [];
  const items: EditorialFeatureItem[] = [];
  const parts = new Intl.DateTimeFormat("en-US", {
    month: "2-digit",
    day: "2-digit",
    timeZone: "America/Los_Angeles",
  }).formatToParts(new Date(now));
  const day =
    parts.find((part) => part.type === "month")?.value + "-" + parts.find((part) => part.type === "day")?.value;
  if (day.startsWith("02-"))
    items.push({
      id: "black-history-month",
      title: "Celebrating Black History Month",
      subtitle: "Honor the achievements, creativity and contributions of Black communities.",
      publisher: "Becomuna · Community recognition",
    });
  if (day.startsWith("12-"))
    items.push({
      id: "winter-holidays",
      title: "Celebrating the holiday season",
      subtitle: "A season for reflection, gratitude and connection with your community.",
      publisher: "Becomuna · Community recognition",
    });
  if (day >= "01-01" && day <= "01-07")
    items.push({
      id: "new-year",
      title: "Welcome to a new year of learning",
      subtitle: "Make space for new goals and new opportunities.",
      publisher: "Becomuna · Community recognition",
    });
  for (const record of state.campaigns) {
    const c = record.snapshot;
    if (record.status !== "scheduled" || c?.placement !== "dashboard" || !c.endDate) continue;
    const eligible =
      c.audience === "Active learners"
        ? persona === "dashboard"
        : c.audience === "All site members" &&
          ["dashboard", "family", "teaching", "facilitation", "registrar", "siteHome"].includes(persona);
    if (!eligible) continue;
    const stamp = localStamp(now, c.zone);
    if (stamp < c.date + "T" + c.time || stamp.slice(0, 10) > c.endDate) continue;
    items.push({
      id: "campaign-" + record.id,
      title: c.name,
      subtitle: c.content,
      publisher: "Cedar Learning · Community campaign",
    });
  }
  return items;
}
