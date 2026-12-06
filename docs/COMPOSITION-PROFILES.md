# Brentwood V1 composition profiles

One product identity, one token system, one set of components. Profiles are guidance for composing existing primitives; they are not separate themes, libraries, feature flags or access roles. A single workflow can move between profiles (for example an instructor reviews a submission in an operational view and explores aggregate outcomes in an intelligence view).

| Decision        | Learning                                                    | Operational                                                              | Intelligence                                                                 |
| --------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Primary purpose | Orientation, encouragement, progress and next step          | Complete work accurately and efficiently                                 | Understand evidence and make decisions                                       |
| Hierarchy       | Next meaningful action, active classes, upcoming activities | Queue, current task, exception, recorded outcome                         | Scope, freshness, headline measures, breakdown, evidence                     |
| Typography      | Editorial headings; reading 16px/1.65; body for support     | Body 14px, functional 16px headings, captions only supplementary         | Editorial page/section headings, DM Sans metrics and tabular numerals        |
| Density         | Comfortable controls, relaxed gaps, no unnecessary tables   | Compact tables, standard controls, clear row identity and keyboard focus | Standard spacing, selective hero metrics, exact values on demand             |
| Surfaces        | White/cool neutral; selective soft-blue orientation         | Flat white panels; borders where grouping matters                        | Plain metric rows, restrained panels, accessible charts                      |
| Actions         | One clear next action, strong navy alternative              | One primary command per task; outline secondary; low-emphasis support    | Clear scope/filter/drilldown/export; preserve definitions                    |
| Progress/status | Recorded completion and next step, not playback             | Actual saved state, ordinary waiting neutral, real exceptions amber      | Measured zero distinct from missing, owner-supplied comparisons and severity |
| Reference       | Learner home, guardian home, instructional workspace        | Teacher/facilitator, registrar, Launch Studio, editor                    | Site leader, executive, analytical, geographic, report document              |

Use the common shell, PageFrame/PageHeader, layout primitives, typography, canonical actions and icons. Apply explicit density, size, surface and gap props locally; do not create a global persona theme. The approved palette is midnight navy, primary blue and cool neutrals, with selective soft blue. No sand or ivory complementary family. Semantic warnings remain amber. All profiles must meet the same accessibility, focus, responsive and honest-state requirements.

## Acceptance

Evaluate five widths (320/390/768/1280/1440), keyboard and pointer interactions, focus visibility, zoom/reflow, states and manual rendered quality. For intelligence also inspect print and exact-value accessibility. Passing CI is technical verification, not visual signoff. A profile does not prove feature parity or authorize data disclosure.
