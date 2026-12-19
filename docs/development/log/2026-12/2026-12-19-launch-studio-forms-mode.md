# Launch Studio forms mode and shared site details

Date: 2026-12-19. Product owner directed, for Becomuna work item `0148-launch-studio-site-setup`. Launch Studio can now be completed with forms, with a toggle in Launch Studio for the assistant. The site details it collects are the same details as in site settings, edited with one shared form. Committed to `claude/dazzling-keller-eebth6` and merged to `main` (product owner directed), with `main` at `7e37328` merged in first.

## Page contracts

- **`LaunchStudioPage`:** `LaunchStudioPageProps` is now a union of `LaunchStudioFormsProps` (`mode: "forms"`) and `LaunchStudioAssistantProps` (`mode: "assistant"`). The assistant variant takes the same props as before, plus `mode`. Both take an optional `onModeChange`. When it is given, the page shows a "Set up with" Forms/Assistant toggle. The host owns the mode and where it is remembered.
- **Forms mode:** `setup` is a `LaunchStudioSetupSection`. It is either `{ kind: "siteDetails", form?, locked? }`, which renders the shared site details form or a locked message, or `{ kind: "destination", description, action }`, which links to the page that owns the section, such as people or programs. Some fields stay assistant-only.
- **`SiteSettingsPage`:** new optional `setupDetailsForm`, which renders a "Site details" panel with the same shared form. The address moved out of the profile form into this panel, so `SiteProfileDraft` is now `{ name, timezone }`.
- **`SiteSetupDetailsDraft`:** new public type for the shared form: `kind` (`physical` or `virtual`), `address`, `description`, `communityServed`, `contactEmail`, `contactPhone` and `websiteUrl`. The address appears only for in-person sites.
- **Freeze list:** `LaunchStudioAssistantProps`, `LaunchStudioFormsProps`, `LaunchStudioMode`, `LaunchStudioSetupSection` and `SiteSetupDetailsDraft` were added.

## Stories and reference

- **Launch Studio:** new `Forms` story covers the toggle, an address error, switching to online, saving, a destination link, and switching to the assistant and back.
- **Site settings:** the `EditableAddress` story was replaced by `SiteDetails`.
- **Reference app:** the site settings page saves the shared site details. The address it saves is the one the reference already keeps.

## Verification

- **Pass:** `typecheck` on both configs, lint, format, the launch studio and site settings stories (12 tests), `test:package`, `build-storybook` and `test:storybook` (full suite), and the full `check` up to `test:size`.
- **`test:size`:** fails on `main` at `59f09ef` and `7e37328` with or without this change; after merging `7e37328`, Patterns is 246.4 kB. On `main`: Patterns 243.4 kB gzip (budget 160), Domain 95.3 (68) and Analytics 79.9 (63). With this change, Patterns is 244.4 kB, about 1 kB more for the shared form and the forms mode.
