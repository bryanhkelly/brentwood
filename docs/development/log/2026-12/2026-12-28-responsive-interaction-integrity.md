# Responsive interaction integrity

Owner-directed cross-repository reliability improvements, based on main b57888ec0334af9a4c042287eb726201784c5be0.

## Meaningful changes

- Master-detail transitions move focus into a visible mobile detail pane and restore the previous record control (or the queue), and conversation sizing follows the visual viewport.
- Directory tables preserve their declared identity column even when a stored configuration hides it, and bulk actions describe the total and on-page selection.
- Cursor pagination uses localized labels, navigation semantics and busy state. New shell strings use the provider dictionary.
- After a failed local deferred-component retry, an optional provider callback delegates recovery to the application; Brentwood does not reload the host or decide about drafts.

## Verification

Focused TypeScript and two SSR tests passed. Full local checks and visual comparison were not rerun at the owner's direction.

## Remaining work

Mobile focus and deployment recovery need actual browser evidence, exact CI and independent visual acceptance before package promotion. Existing approved consumer pin is unchanged.

## References

- [Engineering governance](../../../ENGINEERING-GOVERNANCE.md)
- [Directory integrity test](../../../../tests/ssr/directory-integrity.test.tsx)
