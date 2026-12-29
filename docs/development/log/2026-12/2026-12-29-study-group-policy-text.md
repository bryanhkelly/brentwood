# Study group permission: show the policy a guardian agrees to

Base revision: `dd9ac12fa0697cf953dba5c36aca16a8ad7658b9`.

## Meaningful changes

- `StudyGroupGuardianPage` permissions take optional `policyText`, `policyPublished` and `history`. With text, the page shows it in place of the notice that it does not provide the policy.
- A confirmation is cleared when the decision or the text changes, so nobody agrees to words they were not shown.
- Permissions without text are presented as before. No public name is added.

## Verification

Passed locally: typecheck, lint of the changed layers, docs, page contracts, naming, foundations, 1,138 unit tests, build, installed-package consumer, Storybook build and all five stories of this page in Chromium. The story was looked at in light mode at 390 and 1280 pixels. The full Storybook suite, other engines and visual comparison were not run. The `PolicyTextAndHistory` story covers reading the text, the history and a text that changes before the guardian confirms.

## Remaining work

Independent and owner visual review; package promotion. Becomuna supplies the text once its policy text migration is allocated and applied. Whole library, domain and analytics size budgets already fail on main, at the same measured sizes.

## References

- [Stories](../../../../src/reference/study-groups-page.stories.tsx)
