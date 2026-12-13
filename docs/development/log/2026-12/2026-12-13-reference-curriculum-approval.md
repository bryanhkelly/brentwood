# Reference journey 3: curriculum creation, review and publication — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `81cec51d` on `main`.
- The existing suite covers the AI & Digital Skills course through approval, publication, revision to version 2, catalog adoption, Class pinning and the content preparation pipeline. Walked course creation as the site leader for a new course.
- Compared pinned CAN OS `operations.curriculum.tsx`, `operations.curriculum_.new.tsx` and `operations.curriculum_.$courseId.tsx`: curriculum library, course creation (code, title, subject) and authoring, with publication in the same studio.

## Gap found through the interface

A newly created course starts with one empty Introduction section. Its draft could be approved and published as version 1, so a Program could adopt a course whose only lesson was blank.

## Implemented

- The shared curriculum state (`src/reference/fixtures/curriculum-state.ts`, owned by the editor studio composition used by Storybook and the reference app) adds `curriculumApprovalBlocker`. Saved drafts may stay incomplete, and rejection remains available. Approval requires learner-facing content in every section, and publication re-checks it, so a draft approved under the earlier rule still cannot publish empty content.
- The editor studio disables Approve and Publish while blocked and names the section to complete in an attention `Notice`.
- Downstream: once the new course is published, the curriculum library shows its version and Program setup offers it as an enabled curriculum source.
- Catalog: the three curriculum routes above are `reference-journey-implemented`. `operations.curriculum_.publishing.tsx` remains unresolved because its publisher packs belong to the marketplace journey.

## Verification

- `reference:test`: 173/173, including a test that a new course cannot be approved or published until it has content, that rejection is still allowed, that a legacy approved empty draft cannot publish, and that a completed course publishes version 1.
- Storybook `editor-studio.stories.tsx`: 5/5 interaction tests passed. Repository `typecheck` and focused ESLint passed.
- `cross-workspace-learner-journey` passed. It now asserts the blocker message and held Approve and Publish buttons, writes content, saves, approves and publishes, checks the library row reads "Version 1", and checks the course is an enabled Program curriculum source.
- Full `reference:browser` passed all 11 journeys.

## Remaining in journey 3

- Curriculum import from the marketplace and publisher packs are covered under journeys 12 and 14.
- Becomuna finding: `authorCurriculum`, `reviewCurriculum` and `publishCurriculum` exist. Whether the server enforces non-empty learner content at review is for the Becomuna workstream to confirm.
