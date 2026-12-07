# System-wide design consistency — 2026-12-07

First consolidation pass: shared form and rich-card footer alignment, single-destination trailing chevron, reuse rich EntityCard for dashboard card previews, align learner and teaching hero actions, remove repeated guardian update, provide one scoped compact calendar in dashboard composition, share month-cell generation with the full calendar and use a neutral calendar toolbar command. Existing personas, route adapters and permissions are preserved. Added source-level regression assertions to existing Storybook and reference-browser coverage.

Verification: targeted source inspection and guarded replacements only; full local npm check, Storybook, reference browser, visual and deployed acceptance were not executed in this editing environment. Executive/report and non-DashboardLayout homes require separate composition review. No new package export or dependency.
