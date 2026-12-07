# Calendar context and scheduling

## Implemented

Canonical calendar source identities distinguish records and occurrences. Calendar previews are anchored popovers; URL-selected records retain the detailed drawer. Scoped calendar views and embedded upcoming schedules reuse one role-filtered reference projection, with links from class, program, site, organization and faculty/family experiences. Assignment deadlines now come from the teaching fixture. Personal invitations support quick RSVP and in-app invitation projections. The scheduling assistant computes participant free/busy intersections without exposing private event content. Event profiles expose organizer, location, agenda, record links and individual ICS export.

## Boundaries

The reference is synthetic, not an integration with live calendars. Scope keys identify the single fictional ecosystem, not arbitrary production entity IDs. The availability assistant does not reserve rooms, infer working hours outside the fixed window, or make external invitations. Calendar preview uses the existing responsive popover (not a mobile-specific bottom sheet). Full record actions beyond available reference workflows, resource reservations, public publishing, live synchronization, advanced recurrence, actual reminder delivery, and full organizational analytics remain outstanding.

## Verification

Reference design, tests and build passed for the scoped calendar and scheduling assistant revisions. An earlier browser regression reached the unrelated Website & Brand wireframe assertion (expected 7 radios, found 0). Added explicit scoped preview round-trip and availability browser coverage. The repository-wide formatting and size checks remain separate outstanding gates.
