# Launch Studio operational preparation and audience journeys

Reference demo only: no live API, database, authentication, hosting, storage or payment integration. Reused the existing LaunchWorkspacePage and reference state; no application style overrides.

- Team responsibilities: persisted role assignments for site leader, instructor, registrar and room facilitator; staffing is consumed by readiness and projected into the existing people and site staff views.
- Schedules and capacity: confirmation and notes against the existing Class sessions and deployment capacity; no second schedule model.
- Funding and registration: free or sponsored noncredit pilot with sponsor and registration requirements; existing registration page reflects the plan. Independent educator paid offerings retain simulated tuition.
- Safety and opening: readiness fingerprints invalidate when underlying preparation changes; enrollment can be paused without withdrawing the site or deleting existing enrollment; operating site links to the existing site leader dashboard.
- Audience onboarding: school operator entry aliases the existing Launch Studio; family, student and staff have independent persona routes, private revisioned drafts, explicit preparation submission and links to existing role workspaces. Submission does not fabricate an admission, profile change, qualification approval or authority grant.
- Site facility plan appears in existing site spaces. Existing website/editor/outreach/catalog paths remain in place.

Added state tests for incomplete staffing, funding and revision boundaries, persona routing tests and browser coverage for operations and audience onboarding.

Prior exact commit c63c66b212eb75cc138a67bf6212fa36b5a82231: run 47736367744 passed the full reference application job (36 tests, zero design violations, build and browser journey) and all five cross-browser jobs. Repository-wide formatting failed. Latest operational and audience changes require exact-head CI and visual acceptance. Earlier concurrent pushes cancelled intermediate runs. Local checkout unavailable (GitHub DNS). Remaining fidelity gaps: full editable multi-room schedules and facility questionnaires, detailed audience document/qualification and application submission workflows; current onboarding submits fictional preparation only. Do not claim complete Level 0 acceptance.
