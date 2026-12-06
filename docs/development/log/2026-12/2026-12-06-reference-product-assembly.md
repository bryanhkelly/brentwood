# Reference product assembly

## Meaningful changes

Assembled 34 route definitions (including dynamic Class routes) into the existing static reference application. Reused public Brentwood page exports for learner, guardian, instruction, registrar, site leader, organization, site, program, deployment, Class, enrollment, registration, communication, calendar and record experiences. Promoted the existing Launch Studio story composition into a shared fixture consumed by both Storybook and the reference app. Existing story fixtures and shared local state underpin the pilot. No production API or DB access. Corrected the duplicate attendance feedback and applied CI-reported formatting. Repaired pre-existing story typing failures (dialog descriptions and exact role matchers).

## Verification

Revision ee96dbd7e17c3942fb80d0cbc5e0b56b8d333831 passed the dedicated reference job, including state/route tests, TypeScript/Vite build, Chromium navigation and screenshots, registration and shared attendance interaction, reload/reset and network isolation. The overall workflow remains unaccepted; full-package performance is over budget and formatting corrections require a new run. Do not claim the whole application or deployment is complete.

## Remaining work

Expand full synthetic ecosystem, persona continuity, cross-page state and route contract coverage. Recover and wire the mature Launch Studio website/brand, Classroom Connect, reporting/intelligence, commercial, assistant and other remaining product capabilities against actual source. Existing noncredit pilot has no official daily attendance, report cards, transcripts or issued credentials; add realistic appropriate scenarios rather than fabricate official records. Launch Studio fixture local state must become shared. Static deployment requires configured hosting authorization. Preserve existing release gates.

## References

- [Reference PR #28](https://github.com/bryanhkelly/brentwood/pull/28)
- [Browser verification run](https://github.com/bryanhkelly/brentwood/actions/runs/47688862490)
- [Recovered assets and reference development](../../../../apps/reference/README.md)
