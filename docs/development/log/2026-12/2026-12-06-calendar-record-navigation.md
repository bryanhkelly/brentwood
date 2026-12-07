# Calendar record navigation

## Meaningful changes

Added a canonical CalendarEventDetails composition with primary and related record links. The reference calendar links session, community, conference, personal and observance events to their selected event profile; assignment deadlines open the actual identified assignment; professional appointments open their booked engagement. Study group links and class links reflect the active persona. The selected calendar date and event are represented in the URL. Record pages return to that selected event. Unknown or inaccessible records omit links and show restricted feedback.

## Verification

Added route-resolution assertions and reference browser scenarios for selected session details, assignment details, return navigation, refresh and inaccessible calendar records. CI and visual evidence are pending for this revision. The original CAN OS route source was reviewed; the supplied live demo URL was not renderable via web access.

## Boundaries

Existing event profiles and the learner work page are reused; the reference remains synthetic with no backend authorization claim or consumer design override.
