# Reference journey 6: private learner notes in every Class — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `a83c3a34` on `main`.
- Walked personal and institutional demo Classes as Danielle Mitchell. The pilot Class already has session notes, discussions, resources, assessments and a calendar. Every other demo and Program Class offered only "Mark activity complete", so a learner could not keep notes while learning.
- Pinned CAN OS has a `PrivateLessonNotes` component (per-lesson private notes with save), but no pinned route renders it, so no catalog row is resolved by this slice. Becomuna exposes `listPrivateLessonNotes` and `savePrivateLessonNote`.

## Implemented

- `learner-notes-state.ts`: private notes per learner workspace, keyed by Class and activity (workshops use one Class-level note). Notes save on change, clear when emptied, cap at 4,000 characters and restore defensively.
- `DemoOfferingClass` adds a **My notes** tab to both the structured and the workshop layout. It uses a canonical `Field` and `Textarea`, states that staff cannot see the notes, and reports the save state. The page takes the owning workspace as `noteOwner`, so the personal (adult and older-adult) and institutional callers keep notes separate.

## Verification

- `reference:test`: 182/182, including a test that notes stay in their own workspace, clear when emptied, are truncated to the cap, reject malformed owners and keys on restore, and persist with the learner state.
- Reference typecheck and focused ESLint passed. `adult-home-and-credentials` writes a note on Community Health Education, reloads and checks it is retained and the save state shows.
- Full `reference:browser` passed all 11 journeys.

## Remaining in journey 6

- Discussion and shared materials exist only for the pilot Class; demo and Program Classes have no instructor-shared resources or threads.
- Live, facilitated and Classroom Connect sessions are presentation-only demonstrations.
