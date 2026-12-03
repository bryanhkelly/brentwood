# V7 implementation rules

Product design system only. No websites, partner branding, application routes, authentication, API clients, databases or business services. Use can-os as read-only reference. Preserve V6.1 visual language until changes are reviewed. One canonical component per capability; native HTML is encouraged where appropriate. Stories use fictional data and local state.

## Foundation-first milestone

Prioritize independent installation, committed lockfile, typecheck, Storybook build, actual browser interactions, visual review, accessibility and package consumption. Do not expand reference screens until these foundational results are established. Resolve defects in the owning component rather than adding story-only workarounds. Do not declare validation successful from source inspection or CI configuration alone.

## Current freeze

Foundation is a **verified candidate, not locked**. Until the owner completes [docs/VISUAL-REVIEW-CHECKLIST.md](docs/VISUAL-REVIEW-CHECKLIST.md) and records a lock or reopen decision in [docs/OPEN-GAPS.md](docs/OPEN-GAPS.md):

- Do not add persona/reference screens, public exports, capture cases, chart recipes, or dependencies.
- Fix defects in owning components; update docs only when status changes.
- Intelligence/reporting stays a separate owner pass; do not expand analytics surface to unblock non-reporting work.
- Prefer one canonical composition per archetype. Role variants share one story factory and keep Interactive coverage; do not add parallel VisualReview stories unless capture needs a distinct state.

## Public API

New named exports require: demonstrated composition need, owning component story, interaction contract note, and an intentional bump of the export freeze baseline in `scripts/smoke-package.mjs`. Prefer foundation-candidate and documented candidates. Experimental wrappers are not preferred for new routes. Catalog status stays `candidate` until explicit lock/tag approval.

## Working process

- Prefer a branch and pull request for multi-file work. Do not push one-file “Integrate X: filename” commits that leave main red between steps.
- Batch related changes: implementation + stories + docs + capture updates in one coherent revision.
- Keep status docs short (`FOUNDATION-READINESS`, `RELEASE-READINESS`, `OPEN-GAPS`). Do not append long agent pass journals there.

## Interface contracts

Use semantic tokens and stable typed component props. Maintain accessible names, visible focus, keyboard operation, responsive layouts, and honest empty/loading/error states. Keep authorization, persistence and data fetching outside the design system. New components require demonstrated composition needs and documented interaction behavior.
