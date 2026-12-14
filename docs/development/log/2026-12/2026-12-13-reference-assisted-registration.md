# Reference foundations slice 10: learner records and assisted registration — 2026-12-13

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `0dba73e3` on `main`.
- Learners were a fixed list of four seeded learner workspaces. No learner could be created. **Create a personal account** only renamed the seeded learner Alex Morgan (`dashboard`), so every new account was the same identity.
- Learner workspace pages use the persona as both workspace type and data key (`personalLearning[persona]` and similar). Signing in as a new learner without separating the two would show another learner's notifications, calendar and saved learning. That is a privacy defect, so self-service sign-up is a separate, later slice.

## Implemented

- **Learner records** (`learner-account-state.ts`): created with first and last name and a unique, normalized email. Restore keeps the sequence. Each learner's placements live under their own id in `personalLearning`, and restore now keeps those keys.
- **Assisted registration:**
  - `registerLearnerForClass` registers a learner record into a Program Class through the shared `class-enrollment.register-direct` command, with its capacity count. Capacity, admission and closed-registration rules and messages apply as for self-registration.
  - The Program record offers **Register a learner** for published Classes: choose an existing learner or **New learner** (name and email with field errors). Rejections, such as a full Class, are shown in the dialog.
- **Same lifecycle:**
  - Created learners appear on Class rosters and receive attendance, assessment and completion through the same per-Class records and commands. They receive organization-issued certificates.
  - The instructor roster links each one to a person record showing their Classes, completion and certificates, visible to site staff and instructors.
  - `visibleCredentialRecords` accepts a learner record id.
- **Dialog validation fix:** the new learner dialog fields, and the assessment and session dialogs from earlier slices, previously marked fields `required`. That let the browser's native bubble block the form's own field errors. They now use the established **Required.** description pattern from the invite-staff dialog.

## Walked and verified

`blank-slate-institution` continues:

1. The site leader opens **Register a learner** on the Spring cohort. No learner records exist, and an empty submission shows **Enter a first name.**
2. The leader creates **Rosa Alvarez** and registers her. Registering her into the full Summer cohort shows **This Class is full. Join the waitlist to be offered a seat.**
3. Priya Natarajan records Rosa present for both remaining Spring sessions and confirms completion.
4. The roster link opens Rosa's person record. After a reload it shows the Spring Class and **Harbor money matters · Spring · Certificate of completion**.

Unit tests:

- **Learner records** (`learner-account-state.test.ts`): validation, normalization, duplicate rejection and restore sequence.
- **Assisted registration** (in `class-instruction-state.test.ts`): site staff register a created learner who then attends, completes and is recognized. It covers registration, duplicate registration, persistence of placements, unknown learner, the full-Class message, completion and a certificate credited only to that learner.

## Verification

- `reference:test` passed 204/204. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all twelve journeys in one run (`BRENTWOOD_REFERENCE_PORT=4194`).
- GitHub CI was not observed.

## Not covered (still open)

- **Self-service sign-up:** this still renames the seeded learner. The next slice separates workspace type from learner data key, so a created learner can sign in to their own workspace without seeing another learner's data.
- **Learner records:** they cannot yet be edited or merged.
