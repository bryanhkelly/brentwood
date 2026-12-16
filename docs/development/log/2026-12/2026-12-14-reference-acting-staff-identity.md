# Reference foundations slice 22: acting staff identity and conversations — 2026-12-14

## Baseline

Continued from `5a0c546a` on `main`. A created staff member acting in a workspace (an Instructor in teaching, or, since slice 19, a Site leader in site administration) used the seeded persona's per-person data key (`teaching` or `siteHome`). As a result:

- The account menu showed the seeded instructor's name and portrait (for example **JW** while acting as Priya Natarajan), and the seeded instructor's professional profile.
- Messages showed the seeded instructor's pilot conversations with Alex Morgan, and conversation search indexed them.
- Account settings and notification state were shared with the seeded persona.
- While Priya acted, the seeded instructor's entry in **Switch workspace** took Priya's name.
- An acting Instructor could create community events recorded as owned by the seeded instructor.

## Implemented

- **Workspace keys** (`persona.ts`): `Workspace` adds `StaffWorkspace`, a role-qualified key `teaching:staff-N` or `siteHome:staff-N`. `workspacePersona` derives the workspace behavior from the key, and `isStaffWorkspace`, `staffWorkspace` and `workspaceStaffId` build and read it. The key is a pure function of who is acting, so no state lookup is needed to know which workspace behavior applies.
- **Per-person data** (`main.tsx`): the data key is the acting learner, the acting staff member's workspace key, or the persona. Account settings, notifications and conversations follow it. `readAccountPreferences` accepts staff workspace keys.
- **Identity:** a created learner or staff member shows their own record's name (or their own preferred name), email and role, their own uploaded photo or initials, and no professional profile.
- **Conversations** (`record-access.ts`, `shared.tsx`, `workspace-record-index.ts`): `pilotMessageActor` resolves from the raw workspace key, so only the seeded learner and instructor hold the pilot conversations; conversation search uses the same key.
- **Switcher:** the seeded instructor's entry keeps the seeded instructor's own name while a created staff member acts.
- **Events** (`event-state.ts`): created staff cannot create community events, which record a persona owner; the command refuses with an explicit message instead of recording the seeded persona as owner. A credential recipient's name (`credential-profile.tsx`) resolves through `workspacePersona`.

## Walked and verified

`blank-slate-institution`:

1. Acting as Priya Natarajan, the account menu is **PN — Account menu for Priya Natarajan** with no portrait image, and Messages shows no **Welcome to AI & Digital Skills** conversation.
2. Switching to the seeded **Classroom instructor** shows **Account menu for Jordan Williams**, and the welcome conversation is present.
3. Switching back to Priya returns to her teaching home; the rest of her Class operations pass unchanged.
4. Acting as Lena Ortiz shows **LO — Account menu for Lena Ortiz**.

Unit coverage: staff workspace key construction, validation (zero ids, roles that cannot be acted in, bare ids, personas), behavior persona and staff id, and that pilot conversations and conversation search are empty for an acting staff member and a created learner.

## Verification

- `reference:test` passed 214/214. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`), including `learner-dashboard-and-workspace-primitives`. ESLint first reported an unused import in `workspace-record-index.ts`, fixed before commit.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- Program Classes have no instructor–learner messaging of their own yet; an acting Instructor's Messages page is empty rather than holding Class conversations.
- Community events cannot be owned by created staff (see above).
- A person with records at two sites has a separate workspace key per record.
