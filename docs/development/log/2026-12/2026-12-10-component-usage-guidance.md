# Per-component usage guidance — 2026-12-10

## Meaningful changes

- `scripts/component-usage.mjs` holds per-component usage: use for, not for, and which component to use instead and when. All 55 public core components have entries, consistent with the existing [component guidance](../../../COMPONENT-GUIDANCE.md) tables.
- Catalog generation merges the entries into each component's governance (`whenToUse`, `whenNotToUse`, new `alternatives`, related components) and fails when a core component lacks an entry, a new public component lacks one, an alternative is not a public component, or the backlog is stale.
- The 249 pattern, domain and analytics components that still have only family-level guidance are listed in the shrink-only `FAMILY_GUIDANCE_ONLY` backlog. Component-specific guidance coverage in the catalog rose from 27 to 75 of 304 canonical components.
- New Storybook page **00 Start here/Usage guidance** renders the entries; its test asserts every public core component has a row and no row is missing guidance.

## Verification

Local, Windows, Node 24.10.0: the usage and catalog story tests, `build` (catalog generated for 638 exports), `lint`, `format:check`, `naming:check`, `typecheck`, `test:unit`, `test:foundations`, `test:publish`, `docs:check` and `docs:test` passed.

## Remaining work

Author entries for the backlog family by family as each assignment consolidates it, starting with the patterns most used by Becomuna. Independent review of the core entries' wording.

## References

- [Component API review standard](../../../COMPONENT-API-STANDARD.md#6-required-evidence)
- [Component guidance](../../../COMPONENT-GUIDANCE.md)
