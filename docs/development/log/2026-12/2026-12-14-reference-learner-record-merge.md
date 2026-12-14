# Reference foundations slice 24: merging duplicate learner records — 2026-12-14

## Baseline

Continued from `88eb976a` on `main`. Assisted registration and self-service sign-up refuse a second record with the same email, but nothing stops one person from being registered twice under different emails. Once that happened, the two records kept separate placements, attendance, completions and certificates, and could not be combined.

## Implemented

- **Learner records** (`learner-account-state.ts`):
  - `LearnerAccount.mergedFrom` lists the duplicate identities merged into a record, oldest first.
  - `mergeLearnerAccounts` removes the duplicate and appends its identity, carrying the duplicate's own merge history along.
  - A merged id is retired: `createLearnerAccount` issues ids after every id ever issued, so a retired id (and anything still keyed by it, such as browser-local account preferences) is never given to someone else.
  - Restore still requires ids in issue order; the only gaps allowed are ids retired by a merge. Merge history entries must use valid, unissued ids.
- **Merge command** (`state.ts`):
  - `learnerMergeBlocker` refuses merging a record with itself or a missing record, and refuses while both records hold a place in the same Class (placement, waitlist place or seat offer). The site's staff must withdraw one place first, so no Class record is ever combined ambiguously.
  - `mergeLearnerRecords` re-keys every store that holds the duplicate's id, explicitly:
    - placements;
    - each Class's attendance, completions, completion history, scores, waitlist and seat offers;
    - enrollment history, notes, saved learning and institution follows;
    - learning shares (a share between the two records is dropped);
    - personal calendar events and community event registrations (a duplicate registration is dropped);
    - reviewed offering completions.
  - The kept record's profile wins over the duplicate's.
- **UI** (`learner-record.tsx`): site staff and registrars see **Merge duplicate record**, a destructive `ActionDialog` with a **Duplicate record** choice; a blocked merge shows the reason as the field error. The record lists **Merged records** (name and email).
- **Programs notice** (`admin.tsx`): the notices for published and configured Program Classes no longer say that operating authorization is separate; since slice 23, registration needs the site's current operating authorization, and the wording now says so.

## Walked and verified

`blank-slate-institution`, at the end of the journey:

1. Registration reopens for **Harbor money matters**, and the site leader registers a **New learner**, **Rosa Alvarez · r.alvarez@harbor.example.org**: a duplicate of Rosa Alvarez-Reyes.
2. On Rosa Alvarez-Reyes's record, **Merge duplicate record** merges that duplicate.
3. After reload, the record lists **Rosa Alvarez · r.alvarez@harbor.example.org** under merged records and holds both **Harbor money matters** and **Harbor money matters · Spring**.
4. **Register a learner** no longer offers the duplicate.

Unit coverage:

- Account level: self and missing merges, merged history, the retired id never reissued, the retired email free again, chained merges, restore round trips, and restore refusing a row that reuses a retired id. The existing out-of-sequence restore rule still holds.
- State level: the blocker for a shared Class, and a merge moving placements, attendance, completion and its history, and the certificate to the kept record. The roster shows one record, and the merge survives restore.

## Verification

- `reference:test` passed 217/217. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`), including `learner-dashboard-and-workspace-primitives`.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- Browser-local account preferences stored under the duplicate's id are not moved; the retired id is never reissued, so they are simply unused.
- Merges cannot be undone; the dialog says so.
- Duplicate detection (suggesting likely duplicates by name) is not implemented; staff choose the duplicate.
