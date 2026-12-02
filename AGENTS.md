# V7 implementation rules

Product design system only. No websites, partner branding, application routes, authentication, API clients, databases or business services. Use can-os as read-only reference. Preserve V6.1 visual language until changes are reviewed. One canonical component per capability; native HTML is encouraged where appropriate. Stories use fictional data and local state.

## Foundation-first milestone

Prioritize independent installation, committed lockfile, typecheck, Storybook build, actual browser interactions, visual review, accessibility and package consumption. Do not expand reference screens until these foundational results are established. Resolve defects in the owning component rather than adding story-only workarounds. Do not declare validation successful from source inspection or CI configuration alone.

## Interface contracts

Use semantic tokens and stable typed component props. Maintain accessible names, visible focus, keyboard operation, responsive layouts, and honest empty/loading/error states. Keep authorization, persistence and data fetching outside the design system. New components require demonstrated composition needs and documented interaction behavior.
