# Underlined entity navigation

Owner direction: named records should link to their detail or profile. Use an underline rather than a distinct link color for these references. Extend the existing Link variant; no application CSS or new public component.

First implementation covers learner home and My learning class titles, pilot assignment and released-grade titles, linked Class context, instructor names, People directory and basic learner/staff profiles, organization/deployment/Class directory names, selected-date calendar event links with independent preview, and selected related facts. The caller supplies known routes. The new person-record adapter reads the existing fictional roster and launch team, rejects unknown or unavailable records and preserves the active persona. It is not production authorization or a complete Student 360 implementation.

Added route/role regression and a browser scenario for underline, native link, record identity, refresh and restricted access. Container DNS prevents cloning the repository or running npm and Playwright; exact-revision CI, full browser regression and visual review remain outstanding. Other record families, academic grades, family Class routes, staff rosters, messages, reports, Ask, avatars and remaining related references still need coverage. Do not claim system-wide completion from this first pass.
