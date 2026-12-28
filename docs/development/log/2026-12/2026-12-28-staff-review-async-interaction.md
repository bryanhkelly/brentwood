# Wait for staff review panels to load

## Meaningful changes

The operational staff class Storybook interaction now awaits the Curriculum and Gradebook content after tab selection. Both panels use the previously introduced deferred content contract. The heading, gradebook status, roster, release filtering and empty-result assertions remain unchanged; no test is skipped or weakened. Base revision: `968a6e14ddcc22f9176e5199d06cb86ef2aa5fab`.

## Verification

The focused Storybook test was attempted, but the environment failed before loading the test configuration (`uv_interface_addresses`, permission denied). Independent exact-revision CI must establish browser acceptance. No size budget change or package promotion.

## Remaining work

Read the exact-revision browser results and correct any further regressions. The existing aggregate, domain and analytics size gates remain independent release blockers.

## References

- [Staff class workspace story](../../../../src/reference/staff-class-workspace-page.stories.tsx)
- [Deferred feature boundary](../../../../src/components/workspace/deferred-feature-boundary.tsx)
