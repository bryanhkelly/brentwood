# Shared work draft persistence

The reference app stores private working copies in its existing synthetic state, scoped by actor, record and revision. Assignment authoring, learner responses, grade preparation, assessment responses and conversation composition/replies now survive reload and navigation. Canonical SaveStatus presents successful persistence or a recoverable local-storage failure. Business actions still require explicit submission/publication/finalization; draft removal is part of the same state update as the accepted command. Reset clears drafts. No real user records or API persistence are introduced.

Added unit and browser assertions for restore, isolation and assignment/assessment reload. Local full verification is blocked by GitHub DNS; exact-revision CI is required. Multi-tab conflict resolution, production reauthentication, offline synchronization, attachments and other editors remain separate work.
