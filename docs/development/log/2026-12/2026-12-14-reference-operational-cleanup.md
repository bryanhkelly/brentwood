# Reference foundations slice 17: seat offers, capacity guard, learner record editing and documentation — 2026-12-14

## Baseline

Continued from `9365fa2c` on `main`. Open items from earlier slices:

- A freed Class seat was given to the first waitlisted learner automatically.
- A Program Class's capacity could be reduced below its registrations (minimum 1).
- Created learner records could not be corrected.
- Community schedule zone labels were duplicated literals.
- The pilot's top-level `scores` map was seeded and restored but never read.
- Status documentation still described the distributed Class as Jordan-only and single-learner, and the independent educator as fixed-site.

## Implemented

- **Seat offers** (`class-instruction-state.ts`, `reference-offerings.ts`, `notification-state.ts`, `main.tsx`):
  - A freed seat becomes a seat offer for the first waitlisted learner (`offerWaitlistSeats`). The offer holds the seat, so capacity checks count `programSeatsTaken` (registrations plus held offers) and nobody else can register into it.
  - The learner is notified (**A seat is available**) and sees **Accept seat** / **Decline seat** on the Class page.
  - Accepting registers them. Declining passes the seat to the next learner.
  - Offers restore only for existing, unregistered learners not on the waitlist. `promoteFromWaitlist` is removed.
- **Capacity guard** (`program-class-setup.tsx`): editing a Program Class cannot set capacity below the seats already taken. The existing field message gives the minimum.
- **Learner record editing:**
  - `updateLearnerAccount` and `learnerAccountDraft` apply the creation rules; an email may stay with its own record but not duplicate another.
  - The created-learner record page moves from `main.tsx` into `learner-record.tsx`, with **Edit learner record** for site staff and registrars. Instructors can view but not edit.
  - The id, Classes, attendance and certificates are unchanged.
- **Zone labels:** community schedule labels in notifications, the learner rail, event pages, the calendar and assignment due dates use `communityZoneName()`. Fixture slot strings and the journey 8 attendance page, which belongs to another agent, are unchanged.
- **Dead state removed:** the pilot's top-level `scores` field. Pilot gradebook scores come from per-learner assignment submissions.
- **Pilot singletons, decided:** the pilot Class's assessment review, completion snapshot and applicant seat describe its seeded learners. Assisted registration places created learners only into Program Classes and the distributed Class, which keep every learner's records per Class. Converting the fixture-only paths would add churn without operational value, so they are left as starting conditions.
- **Documentation:**
  - `docs/OPEN-GAPS.md` items 8 and 9 now describe the current foundations and the remaining open items.
  - `apps/reference/README.md` no longer describes the independent educator as fixed-site, the second site as unable to license, or the distributed Class as Jordan-only and single-learner.
  - The intake README records the SHCU adult noncredit V2 intake's disposition (proposed, not dispatched, not consumed until dispatched) and points to current progress.

## Walked and verified

`blank-slate-institution`:

1. After Danielle withdraws, Evelyn's notifications show **A seat is available**. The Class page shows the held seat after reload, and **Accept seat** registers her.
2. Setting the Fall cohort's capacity to 1 with two registrations is held with **Enter a whole number from 2 to 24.**
3. The instructor sees Rosa Alvarez's record without an edit action. The site leader edits it: an empty last name is refused, then **Rosa Alvarez-Reyes** is saved, survives reload and keeps the Spring certificate.

Unit coverage:

- Offer, hold, refusal of direct registration into a held seat, restore, notification, accept and decline.
- Learner record correction rules and restore.

## Verification

- `reference:test` passed 209/209. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed.

## Not covered (still open)

- Organization edit and archive, and site rename.
- Permissions derived from role grants.
- Curriculum and Program ownership by organization.
- Completion revocation history.
- Acting-instructor portrait and messaging.
- Opening authorization for created sites.
- Learner record merge.
- The intermittent mini-player browser timeout.
- **Out of scope for this assignment** (from the owner's December 14 documentation audit): reconciling other Brentwood assignments in `STATE.json`, and all Becomuna coordination records.
