# Person and professional profile route ownership — 2026-12-15

Baseline: `c068b0b63247172a30685769ab3218376e60a655`. Continue owner-directed main-first reference architecture consolidation.

- Move existing person records, learner records, teacher and independent educator profiles, and private professional profile publication into profile-routes.tsx. Preserve the exact profile selection order, existing authority checks, links and publication callbacks.
- Correct the React refs lint failure reported in run 49531976330: render the institutional Class route as a React component so the ref-owning message callback is passed as an event prop rather than to a function invoked during render. Include the stable persona setter in the navigation effect dependencies.
- No authorization rules, design components, dependencies or release budget changes.

Verification: baseline reference build reached browser testing; package-size failure remains open. Source-level migration only; exact-revision CI and independent acceptance remain required. Local full-suite execution unavailable.
