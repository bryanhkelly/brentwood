import { useCoreBrentwood } from "./core-context";
import { Inline } from "./layout";
import { ProductIcon, type ProductIconName, type ProductIconSize } from "./product-icon";
import { Typography } from "./typography";

/** What a scheduled item is, independent of its source record, calendar color and status. */
export type ActivityType =
  | "class-session"
  | "online-class"
  | "assignment"
  | "assessment"
  | "milestone"
  | "office-hours"
  | "community-event"
  | "workshop"
  | "study-group"
  | "conference"
  | "appointment"
  | "personal"
  | "observance";

/** Calendar color categories. A source calendar may assign any of them to any activity. */
export type ActivityColor =
  "learning" | "assessment" | "community" | "study" | "conference" | "personal" | "observance" | "service";

/** The single mapping from activity to icon and fallback color. */
const activities: Record<ActivityType, { icon: ProductIconName; color: ActivityColor }> = {
  "class-session": { icon: "class", color: "learning" },
  "online-class": { icon: "video", color: "learning" },
  "office-hours": { icon: "officeHours", color: "learning" },
  assignment: { icon: "assignment", color: "assessment" },
  assessment: { icon: "quiz", color: "assessment" },
  milestone: { icon: "milestone", color: "assessment" },
  "community-event": { icon: "people", color: "community" },
  workshop: { icon: "workshop", color: "community" },
  "study-group": { icon: "studyGroup", color: "study" },
  conference: { icon: "conference", color: "conference" },
  appointment: { icon: "user", color: "personal" },
  personal: { icon: "calendar", color: "personal" },
  observance: { icon: "observance", color: "observance" },
};

export const activityTypes = Object.keys(activities) as ActivityType[];

/** Used only when the caller supplies no calendar color. */
export function activityColor(type: ActivityType) {
  return activities[type].color;
}

/** Names the activity ahead of supporting text, so the icon is never the only carrier of meaning. */
export function activityText(names: Record<ActivityType, string>, type: ActivityType | undefined, text: string) {
  return type ? names[type] + " · " + text : text;
}

/** Decorative activity icon. The adjacent title or label carries the meaning. */
export function ActivityIcon({ type, size = "standard" }: { type: ActivityType; size?: ProductIconSize }) {
  return <ProductIcon name={activities[type].icon} size={size} />;
}

/** Activity icon with its localized name, for details and other surfaces with room for text. */
export function ActivityLabel({ type, size = "standard" }: { type: ActivityType; size?: ProductIconSize }) {
  const { strings } = useCoreBrentwood();
  return (
    <Inline gap="compact" wrap={false}>
      <ActivityIcon type={type} size={size} />
      <Typography variant="body">{strings.activity[type]}</Typography>
    </Inline>
  );
}
