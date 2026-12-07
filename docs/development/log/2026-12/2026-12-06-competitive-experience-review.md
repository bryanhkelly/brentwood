# Competitive SIS/LMS quality review

## Meaningful changes

The owner rejected minimal dashboard designs as insufficient. Reviewed official Infinite Campus, PowerSchool, Canvas, Schoology, Moodle and Blackbaud references and actual Becomuna main source at `07360f69fb73fdaac1c5f5b7917218a56fde3651`. Established permanent role-specific experience coverage and a competitive quality gate in the existing page standard; amended the active page-template assignment. No new workstream, archive or separate design layer.

Current source provides concrete integration starting points: teaching-dashboard-page uses teaching-classes, facilitated-sessions, supervision-assignments and dashboard-highlights; instruction-reports uses class submissions and session evidence; family-page uses dependents, guardian authorities, enrollments and learner class gradebook; registrar-page exposes academic students, transcripts, terms, placements, grades, credits and graduation operations; learner-records-page uses daily attendance and transcripts; intelligence-page reads assignments, progress, gradebook, participation and event projections. Student-care-page includes purpose-bound support, health and safeguarding paths. These are observed route usages, not a verified complete dashboard data contract.

## Verification

Documentation and source review only; no new page rendering or live workflow validation. Previous CI run 47634657495 had successful Chromium variants but failed component-boundary and whole-library size checks. Existing visual captures were baseline evidence, not current-branch acceptance.

## Remaining work

Apply the gate to all page candidates, beginning with the high-value role dashboards and learner 360. Record API/projection coverage, preserve authority boundaries, remediate CI, capture realistic populated scenarios and review visual quality before mass generation.

## References

[Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md) (see competitive experience section); [active page template assignment](../../work/PAGE-TEMPLATES.md); [previous CI](https://github.com/bryanhkelly/brentwood/actions/runs/47634657495).
