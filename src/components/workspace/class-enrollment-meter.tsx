import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { useBrentwood } from "../ui/full-context";
import type { ClassEnrollmentSummary } from "./class-inspector";

/** Seats occupied, with a bar when the class has a capacity limit. Not a public export. */
export function ClassEnrollmentMeter({
  name,
  enrollment,
  size = "compact",
}: {
  name: string;
  enrollment: ClassEnrollmentSummary;
  size?: "compact" | "standard";
}) {
  const { strings } = useBrentwood();
  const text = strings.collection;
  const { occupied, capacity, waitlisted } = enrollment;
  const seats = text.seatsOccupied(occupied, capacity);
  const limited = capacity != null && capacity > 0;
  return (
    <Stack gap="compact" className="min-w-0">
      <Typography className="tabular-nums">{seats}</Typography>
      {limited && (
        <progress
          aria-label={text.enrollment + ": " + name}
          aria-valuetext={seats}
          value={Math.min(occupied, capacity)}
          max={capacity}
          className={"v7-native-progress block w-full " + (size === "compact" ? "h-1 max-w-32" : "h-2")}
        />
      )}
      {!!waitlisted && (
        <Typography variant="caption" tone="muted">
          {text.waitlisted(waitlisted)}
        </Typography>
      )}
    </Stack>
  );
}
