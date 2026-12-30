# Certificates and badges that can be shared and checked

Base revision: `781600dcf8bf548d7206c4cc5b8c1b400ea3283c`.

## Meaningful changes

- `CredentialWalletPage` shows what an award covers and its skills. An award with a public page offers its link to copy or open and, when the caller supplies it, a link that adds it to a LinkedIn profile.
- The person who decides whether the public page names the learner gets a checkbox. Anyone else reads what it shows and who can change it.
- `CredentialAdministrationPage` drafts take a description, how the award is earned, skills, when awards end and who signs. An approver reads the version's `statement` under its title.
- The wallet's subtitle and empty state no longer say it holds one issuer's awards.
- `CredentialDefinitionDraft` gains eight required fields. The new wallet properties are optional. No public name changes.

## Verification

`npm run check` was run step by step. Documentation, page contracts, lint, format, naming, foundations, unit, typecheck, build, publish, installed-package and the full Storybook interaction suite passed. `test:size` fails for the whole library, domain and analytics budgets; it fails the same way on the base revision.

## Remaining work

Independent and owner visual review; package promotion.

## References

- [Wallet stories](../../../../src/reference/award-records-pages.stories.tsx)
- [Administration stories](../../../../src/reference/credential-administration-page.stories.tsx)
