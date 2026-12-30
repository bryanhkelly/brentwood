# Size limits met without raising them

Base revision: `6667ccc6`.

## Meaningful changes

- `cn` uses a reduced tailwind-merge configuration (`src/lib/class-groups.ts`) that covers the utility groups in the source. A unit test compares it with the full default for every pair of utilities found in components, stories and the reference application, and fails when a new utility needs a group.
- Editing tools, uploads and administrative panels load on demand through the existing `DeferredContent` boundary. The [changeset](../../../../.changeset/on-demand-tools-and-class-groups.md) lists them. Their owners pass shared controls in, as the earlier deferred editors do.
- Content loaded once renders immediately the next time it is shown.
- Questionnaire authoring and the notification feed no longer import shared controls directly. Those imports split the common controls into a separate chunk that compressed worse.
- `test:size` now limits the pages entry and five page exports, each about 5% above its first measurement.
- Recorded exemptions for moved code now name the file that holds it. The number of exemptions is unchanged.

## Verification

| Measurement (kB gzip) | Before | After | Limit |
| --------------------- | ------ | ----- | ----- |
| Button                | 14.6   | 11.0  | 16    |
| Core controls         | 26.0   | 22.3  | 28    |
| Whole library         | 175.6  | 149.6 | 150   |
| Core                  | 47.9   | 44.3  | 49.5  |
| Patterns              | 141.8  | 118.5 | 160   |
| Domain                | 77.0   | 67.8  | 68    |
| Analytics             | 46.7   | 42.9  | 63    |
| Pages                 | 296.9  | 286.8 | 301   |

Local Node 24. Unit and server-render tests (1,197) and the full Chromium Storybook interaction suite (1,152) passed. Stories now wait for content that loads on demand; their assertions are unchanged. Visual captures and the Becomuna consumer build were not run.

## Remaining work

- The whole library has 0.4 kB left and Domain 0.2 kB. The next addition to either needs a matching reduction. Reporting components are the largest group still loaded at once; they belong to the intelligence workstream and were not changed.
- Independent review, visual review of the loading states and the consumer build.

## References

- [Decision log](../../../DECISIONS.md)
