# December 21, 2026 — Program Studio: issuers chosen from a list

Becomuna's program configuration cleanup (migration 0162) limits a credential's issuing organization to the program's organization and those it has a relationship with, and lists them. This lets Program Studio offer that list.

## Meaningful changes

- `ProgramStudioOutcomesStep` takes optional `issuers` ([source](../../../../src/components/workspace/program-studio-page.tsx)). When given, "Who awards it" is chosen from them; "Someone else, named below" keeps the typed name for an issuer outside Becomuna. Without `issuers` the step is unchanged.
- `ProgramCredentialDraft` gains optional `issuerOrganizationId`, empty or absent when the issuer is named in words.
- The fixture's check accepts a chosen organization in place of a name, and a new story, IssuersFromList, shows the choice.
- The [foundation routing record](../../FOUNDATION-ROUTING.md) counts one more routed ENFORCEMENT finding: the `issuers` props spread into the credential details.

## Verification

- Typecheck, lint, format, docs check and tests, page contracts, foundations, unit tests, build, `test:publish` and `test:package` pass.
- The eight Program Studio stories pass, including IssuersFromList: an unlisted issuer is typed, and choosing a listed organization removes the name field.

## Limitations

- The list is whatever the host supplies; Brentwood does not decide which organizations may issue.
