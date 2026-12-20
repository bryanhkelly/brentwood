# Learning opportunity admission workspace slot

Date: 2026-12-20. Product owner directed ("Add to Brentwood first"), for Becomuna's applicant admission screens. Applicants and guardians can save drafts, answer the school's requests, withdraw and respond to an offer on the opportunity page itself, not on a separate page. Committed to `claude/laughing-allen-ecveot`.

## Page contracts

- **`DiscoveryDetailAdmission`:** the `kind: "application"` variant takes an optional `workspace?: ReactNode`. It holds the caller's application and offer workspace for the selected applicant. Once the applicant is authorized and history is ready, it replaces the read-only application facts and the submit command inside the Admission panel. The applicant choice, the authority and history states, and the command notice stay with the page. Without `workspace`, the panel renders exactly as before.
- **Freeze list:** unchanged. No new exported names; the existing `DiscoveryDetailAdmission` type gained an optional member.

## Stories and reference

- **Learning opportunity:** new `ApplicationWorkspace` story. It shows an admitted offer with an open condition: accepting is disabled until the condition is met, and the submit command is gone because the workspace owns it.
- **Reference app:** unchanged.

## Verification

- **Pass:**
  - typecheck, lint and format;
  - the full `check` up to `test:size`;
  - `test:package` and `build-storybook`, both with `BRENTWOOD_CHROMIUM_EXECUTABLE` set to the sandbox Chromium;
  - the Learning opportunity stories (6 tests).
- **`test:size`:** fails on `main` without this change, as recorded on 2026-12-19. This change adds no styles or components.
- **Visual review:** the Learning opportunity page is not among the captured foundation views, so no baseline changes.

## Remaining work

- Becomuna adopts the slot and removes its separate application page.
