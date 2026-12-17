# Account session patterns

Owner-directed WS-SESSION-ACTIVITY-MANAGEMENT slice for Becomuna sign-in session management, from main `4b96fdc`.

Adds exported presentation patterns in `src/components/workspace/account-sessions.tsx`:

- `AccountSessionList` takes the Becomuna account session inventory fields directly (`id`, `authenticationMethod`, `authenticatedAt`, `lastRecordedActivityAt`, `expiresAt`, `current`, `managedDevice`, `sharedDevice`). It lists the current session first and never offers it for remote sign-out. It confirms per-session sign-out and sign-out of all other sessions, and shows progress, outcome, loading, failure, empty and more-pages states.
- `SessionEndedNotice` covers ended, expired, revoked-elsewhere and idle reasons.
- `IdleTimeoutDialog` shows a host-driven countdown for managed-device idle limits.
- `ReauthenticationDialog` wraps host-supplied credential fields.

Interface text lives in the new optional `accountSessions` string namespace, and timestamps use the provider locale and time zone. The public API freeze list gains the four components and their four types, with an owning story `07 Product pages/Shared/Account sessions`. The reference personal account security section now uses `AccountSessionList` with fictional browser-local sessions in place of hard-coded rows.

Library and reference typecheck, focused ESLint, Prettier and naming checks passed locally. Storybook interaction tests, package smoke, visual capture and independent review have not run. Becomuna consumption needs a new package artifact and an approved re-pin.

[Becomuna work specification](https://github.com/bryanhkelly/becomuna/blob/main/docs/development/work/SESSION-ACTIVITY-MANAGEMENT.md)
