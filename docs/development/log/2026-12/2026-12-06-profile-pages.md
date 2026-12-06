# Person and professional profiles

Baseline: `2ab29306f890e0f3e9d6a53d6379da34a4e89aa6`. Reviewed CAN OS profiles route, profile photo, teacher professional background and student preferences, and Becomuna professional-profile read/private-version save flow.

Added canonical PersonProfilePage and ProfessionalProfilePage, a reusable profile-sized Avatar variant and named record landmark. The person page covers instructor, learner, guardian, staff, loading, restricted and error stories. The professional story tests editing a private version and verifies publication is absent without a caller-supplied capability. Retained separate account/security ownership. Catalog now distinguishes the legacy person profile gap from the current professional-profile route. Photo editing, qualification decisions, personal preferences, relationships and publication require authorized owning contracts; do not infer them from mock stories. Updated visual capture and standards.

Prior CI reported one notification interaction assertion across Chromium variants (actual zero unread count); corrected the assertion and the known formatter differences. Whole-library size and strict visual approval remain outstanding. No application cutover.
