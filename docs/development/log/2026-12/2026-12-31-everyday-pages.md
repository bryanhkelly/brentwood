# Documents, Work queue, program details and My Learning

Base revision: `14059402`.

## Meaningful changes

- `DocumentsPage` and `WorkQueuePage` are new page exports, with catalog entries, usage guidance and routes in the demo application. Until they are approved and adopted, Becomuna shows these pages with `DirectoryPage` and `TeachingDashboardPage`.
- `DiscoveryDetailPage` shows a description, facts, how to join, and each class's dates, place and instructor. Admission shows whenever the caller supplies it, for credit or not.
- `MyLearningPage` takes the next task and exact totals, and puts both before the overview. The three counts share one row on a phone.
- `FacilitatorSessionView` asks for a reason only for a learner marked absent or excused.
- Receipts and invoices take actions, site settings takes related records and history, and Program Studio takes a notice.
- The [changeset](../../../../.changeset/everyday-pages.md) lists the public changes.

## Verification

- Documentation, page contract, lint, format, naming, copy, foundation, type, build, publish and size checks pass. Unit tests: 1218 pass. Every story passes: 1173 tests in 223 files.
- Each new or changed page was looked at at 1440 and 390 pixels. Nothing overflows.
- The packed package was not installed in a clean project (`npm run test:package`); it installs from the registry, and runs with the candidate.
- The product owner approved these pages on December 31 from desktop and phone pictures.
- Two older stories failed once each, in Firefox and in WebKit, on the revision before the merge. They now wait for what they check.

## Remaining work

- No visual baseline was captured here.
- Promotion and adoption in Becomuna. An application that supplies `admission` for opportunities that take no applications must stop doing so when it adopts this version.
- The whole library has 0.4 kB left and Domain 0.2 kB, as before.

## References

- [Decision log](../../../DECISIONS.md)
