import type { ReactNode } from "react";
import { Inline, Stack } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { Avatar } from "./workspace-panel";

// Internal to the calendar event panel and the appointment page; not a public export.

/** A person on a calendar event and their reply, already labelled by the caller. */
export type CalendarEventPerson = {
  id: string;
  name: string;
  /** Such as "Organizer". Omitted for ordinary guests. */
  roleLabel?: string;
  response: "accepted" | "tentative" | "declined" | "awaiting";
  responseLabel: string;
  /** Extra caption after the reply, such as when the person replied. */
  detail?: ReactNode;
};

/** The reply's mark, colored as the status vocabulary colors success, attention, danger and neutral. */
function ResponseMark({ response }: { response: CalendarEventPerson["response"] }) {
  if (response === "accepted")
    return <ProductIcon name="check" size="compact" className="text-status-success-accent" />;
  if (response === "declined") return <ProductIcon name="close" size="compact" className="text-status-danger-accent" />;
  if (response === "tentative")
    return <ProductIcon name="help" size="compact" className="text-status-warning-accent" />;
  return <ProductIcon name="circle" size="compact" className="text-status-neutral-accent" />;
}

/** Each person with their initials, role and reply; the reply's mark sits on the initials as in other calendars. */
export function EventPeopleList({ people, label }: { people: readonly CalendarEventPerson[]; label?: string }) {
  return (
    <Stack role="list" aria-label={label} gap="compact">
      {people.map((person) => (
        <div role="listitem" key={person.id}>
          <Inline gap="standard" wrap={false}>
            <span className="relative inline-flex">
              <Avatar name={person.name} size="compact" />
              <span className="absolute -right-1 -bottom-1 inline-flex rounded-full bg-card">
                <ResponseMark response={person.response} />
              </span>
            </span>
            <Stack gap="none">
              <Typography variant="body">{person.name}</Typography>
              <Typography variant="caption" tone="muted">
                {[person.roleLabel, person.responseLabel].filter(Boolean).join(" · ")}
                {person.detail && <> · {person.detail}</>}
              </Typography>
            </Stack>
          </Inline>
        </div>
      ))}
    </Stack>
  );
}
