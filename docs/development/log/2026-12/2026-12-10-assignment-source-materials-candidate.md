# Assignment detail and source materials — implementation candidate

Owner requested a focused assignment detail experience with links to relevant source materials, using proper Brentwood components.

## Implementation

- The existing LearnerWorkPage accepts an authorized detail title and shows the selected record without the collection search or duplicate work table. The collection and creation flows retain their existing behavior.
- The existing assignment workflow uses RecordLayout for instructions and contextual materials and ActionFooter for the learner submission command. Existing submission, grading, release, revision and draft contracts are preserved. Rubric criteria are visible before submission when the assignment actually has a rubric.
- Demo-only curriculum associations map the three original pilot assignments to relevant lessons. The existing LearnerResources reader resolves only the verified community document versions currently pinned to those lessons, with compact DisclosureSection previews. Learners receive actual Class resource-tab links; other roles are not granted learner destinations. No invented file, page or timestamp locators, no duplicate source store, and no live service.
- Storybook interaction and the existing learner browser journey cover the focused page, resource navigation and expandable pinned source.

## Verification and integration boundary

Base: `828475adb65f72e29da635f24cd927517e6201f9`. Main CI run 48612458137 is red (verify: pixel comparison; performance: size gate); its reference-application job passed. The implementation environment has no repository checkout or network-capable package runtime. Candidate has not been typechecked, formatted by the repository formatter, browser-tested, independently reviewed or deployed. Do not advance main while its existing gates are unresolved, and do not change the size budget or approve visual diffs without evidence.

Before integration refresh main, reconcile concurrent changes, run repository formatting/checks, Storybook and reference build/browser journeys, capture desktop/mobile source-reader states, obtain independent visual review and verify the deployed route. No new published component family, dependency, local style override, or production API is introduced. Assignment-specific pinned source authoring, file/timecode locators and a persistent resizable viewer remain out of scope for this demo slice.
