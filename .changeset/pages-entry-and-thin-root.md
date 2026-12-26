---
"@becomuna/brentwood": minor
---

Pattern-layer page compositions now ship from `@becomuna/brentwood/pages`. The published root `@becomuna/brentwood` re-exports the four layer entries only. Domain classroom and education strings, and account-session page strings, load with the modules that read them. Breaking for code that imports a page composition from the root or from `/patterns`; import it from `/pages`. Domain and analytics pages stay on `/domain` and `/analytics`.
