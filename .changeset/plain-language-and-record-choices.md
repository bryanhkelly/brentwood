---
"@becomuna/brentwood": minor
---

People choose records by name, statuses and dates look the same everywhere, and interface text uses plain language.

- `formatDate` and `DateStyle` give dates one style by purpose.
- `RecordChoice` and `WithRecordChoices` describe the records a form offers.
- `StatusBadge` gives a known status word one color and icon, and writes it in sentence case. This takes priority over `tone`.
- `ProductIcon` adds icons so each destination can have its own.
- `ProductShell` shows the person's name and role once, in the account menu.

**Breaking**

- Command forms that took typed IDs require `choices`: the records each field offers. Values are still IDs. Forms that accept `controls` may supply their own control for a field instead.
- `LaunchTaskHistoryRow` uses `task` and `person` in place of `taskId` and `actorId`.
- `ConferenceBookingItem` uses `learner` in place of `learnerId`.
- Website brand records use `website.name` in place of `website.reference`.
- Tag filters use `tagOptions` and `onTagChange`.
- `InstitutionalRecordRow.entityId` is removed.
- `CompletionPolicyDraft.rules` is `readonly string[]`.
- Publication forms take `operations`, `owners` and `requirements`; adoption forms take `classes` and `policies`.
- Default interface text changed. Tests that find controls by their old text need updating.
