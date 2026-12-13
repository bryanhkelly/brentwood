# Reference journey 10: guardian study group permission reaches the learner — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `7dbaff99` on `main`.
- Walked the guardian workspace (Morgan family guardian). The study group permission page recorded **Grant permission** and **Withdraw permission**, and the guardian calendar honored it. However, the learner's study group page and group directory were static fixtures: Alex Morgan (Grade 10) appeared as an active member with sessions, discussion and resources whether or not the guardian had allowed participation.
- Pinned CAN OS `guardian.study-group-consent` and `guardian.group-permissions` record a guardian decision per request; facilitator review still applies after permission.

## Implemented

- `StudyGroupExample` and `CollaborationExample` take an optional `awaitingGuardianPermission`. When it is set, the study group header shows **Guardian permission required**, member-only tabs (sessions, discussion, resources, members) are withheld and an attention notice explains why. The directory row shows the same status in place of **Member**.
- The reference shell passes the state to extended pages through a typed `ExtendedPageProps`. Only the minor learner workspace is gated; adult learners and the facilitator are unaffected.

## Verification

- `reference:test`: 184/184. Reference typecheck, focused ESLint and Prettier passed.
- Storybook: `collaboration-pages` and `study-group-profile-page` stories, 15/15.
- `staff-dashboards-and-records` now checks that the learner is blocked by default, the guardian grants permission, the learner sees **Active member** with a **Sessions** tab and the directory shows **Member**, and that withdrawal blocks the learner again. `entity-headers` checks the blocked learner header without tabs and the facilitator header with tabs.
- Full `reference:browser` passed all 11 journeys.

## Remaining in journey 10

- The guardian can grant or withdraw, but not decline a pending request separately; facilitator membership review after permission is not modeled.
- Guardian course approvals, admission offers, field trips, health and enrichment pages are not yet walked.
