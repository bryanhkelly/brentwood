# Foundation audit dispositions and routing

Every open finding of `npm run audit:foundations` carries a recorded disposition from the ordered rules in [`scripts/foundation-dispositions.mjs`](../../scripts/foundation-dispositions.mjs) (FOUNDATIONS independent review, criterion 6). `test:foundations` fails if any finding is unclassified, names an unregistered owner, or if a rule matches nothing. The per-finding owner, rule and reason are in `artifacts/foundation-consumers.json`.

- **Legitimate**: owned behavior that is not a foundation bypass. The rule states the evidence: control-internal insets sized to control height, the popup positioning reset, Button's pre-validated style, and fixture brand data.
- **Routed**: a literal the owning assignment removes when it migrates that family's consumers. The canonical replacements already exist (Stack, Inline, Grid, Surface, Typography and the role classes); each assignment's closure requires zero findings routed to it. Caller passthrough (className, style and props spreads) routes to ENFORCEMENT's presentation-override audit.

## Acknowledgment

Phases now run serially under one integration owner (AGENTS.md). The integration owner acknowledges these routings on behalf of each assignment, to be confirmed by each assignment's independent reviewer at its closure. FOUNDATIONS keeps no routed backlog; its own findings are resolved or legitimate.

## Current counts

<!-- foundation-routing:start -->

| Owner                | Routed for migration | Legitimate (recorded reason) |
| -------------------- | -------------------- | ---------------------------- |
| ACTIONS              | 5                    | 4                            |
| ASYNC-STATES         | 12                   | 0                            |
| CALENDAR             | 26                   | 0                            |
| CARD-CLOSURE         | 27                   | 0                            |
| COMMUNICATIONS       | 42                   | 0                            |
| DISCOVERY            | 1                    | 0                            |
| ENFORCEMENT          | 228                  | 0                            |
| FORMS                | 15                   | 21                           |
| FOUNDATIONS          | 0                    | 6                            |
| HEADERS              | 21                   | 0                            |
| INTELLIGENCE         | 127                  | 0                            |
| LISTS-TABLES         | 27                   | 5                            |
| MEDIA                | 35                   | 0                            |
| NAVIGATION           | 38                   | 1                            |
| OVERLAYS             | 21                   | 19                           |
| PAGE-TEMPLATES       | 44                   | 0                            |
| PHYSICAL-LAYOUT      | 42                   | 0                            |
| QUESTIONNAIRE        | 6                    | 0                            |
| REFERENCE-ACCEPTANCE | 9                    | 7                            |
| STATUS               | 10                   | 2                            |
| undefined            | 0                    | 0                            |

<!-- foundation-routing:end -->
