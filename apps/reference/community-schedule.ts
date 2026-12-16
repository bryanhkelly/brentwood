/** Published community schedules are Pacific wall-clock times, not UTC instants. */
export function communityDateLabel(date: string, detail: "short" | "long" = "short") {
  return new Intl.DateTimeFormat("en-US", {
    weekday: detail,
    month: detail,
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"));
}

export function communityMonthDayLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(date + "T12:00:00Z"),
  );
}

/** The month and day an event header shows in place of artwork. */
export function communityDateTile(date: string) {
  const [month = "", day = ""] = communityMonthDayLabel(date).split(" ");
  return { month, day };
}

/** Today as a schedule date, in the Pacific wall clock the schedules use. */
export function communityToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
}

export function communityTimeLabel(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return (hour! % 12 || 12) + ":" + String(minute).padStart(2, "0") + (hour! < 12 ? " AM" : " PM");
}

const zoneNames: Record<string, string> = {
  "America/Los_Angeles": "Pacific",
  "America/Denver": "Mountain",
  "America/Chicago": "Central",
  "America/New_York": "Eastern",
};

/** Wall-clock zone name for a site time zone; community schedules default to Pacific. */
export function communityZoneName(timezone = "America/Los_Angeles") {
  return zoneNames[timezone] ?? timezone;
}

export function communityTimeRange(start: string, end: string, timezone?: string) {
  return communityTimeLabel(start) + " – " + communityTimeLabel(end) + " " + communityZoneName(timezone);
}

export function communityScheduleLabel(schedule: { date: string; start: string; end: string }, timezone?: string) {
  return communityDateLabel(schedule.date) + " · " + communityTimeRange(schedule.start, schedule.end, timezone);
}
