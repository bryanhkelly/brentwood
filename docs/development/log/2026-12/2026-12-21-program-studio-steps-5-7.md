# December 21, 2026 — Program Studio: Calendar, Admission and Pricing

Program Studio listed Calendar, Admission and Pricing as upcoming. Becomuna needs them to record when a program runs and where, how learners get a place and when registration is open, and what families pay. This adds steps 5 to 7 to `ProgramStudioPage`, one commit each, built on the Rules step (`d1670394`) on the local branch `program-studio-steps-5-7`.

## Meaningful changes

- New public types in [the page source](../../../../src/components/workspace/program-studio-page.tsx), added to the frozen type list in `scripts/public-api-freeze.mjs`: `ProgramStudioOption`, `ProgramCalendarDateDraft`, `ProgramCalendarDraft`, `ProgramStudioCalendarStep`, `ProgramRegistrationWindowDraft`, `ProgramAdmissionDraft`, `ProgramStudioAdmissionStep`, `ProgramPricingDraft` and `ProgramStudioPricingStep`. `ProgramStudioCurrentStep` includes the three new steps.
- Calendar has four groups. Dates asks when the program starts and ends; a program that runs without an end date asks for a review date instead. Calendar chooses the program's own calendar or an academic year the host offers, whose terms and closures show read only, and holds up to sixty terms, closures and key dates of the program's own. When learners meet asks for the pattern, the days for a weekly pattern, start and end times unless self-paced, and the time zone. Delivery and site asks how it is delivered, the days on site and whether that time is supervised for blended delivery, and the site.
- Admission asks how learners are admitted, with each option's description and a note that guardian consent follows from who the program is for; whether learners join the full program or drop in; an optional capacity, a waitlist only when there is a capacity, and whether families can enroll several learners together; and up to ten registration windows.
- Pricing asks how families pay, with each option's description; the amount and currency unless free or sponsored, and how often families pay for a subscription; the refund policy and refund terms, not asked when free and required for the program's own terms; and which funding families can use.
- Each answer honors a blueprint rule as the earlier steps do. Without a form each step shows the `locked` notice. Messages for one date or one registration window come from `dateErrors` and `windowErrors`, keyed by index, and show after a submission attempt or with a failed command, as Rules' `eligibilityErrors` do.
- The fixture validates the three steps locally. Saving Rules opens Calendar, saving Calendar opens Admission and saving Admission opens Pricing, so the reference app's Program Studio route reaches them. There are fifteen new stories: each step's empty interactive flow, a filled step, a failed save, blueprint-locked answers and a published version. The Rules story now ends on the Calendar step. The catalog requirements and component usage guidance describe the steps.

## Verification

- These pass after each commit: typecheck, the reference app's typecheck, lint, docs check and tests, page contracts, naming, foundations, unit tests, build, `test:publish`, `test:package`, `reference:pages` and `reference:design`.
- All 28 Program Studio stories pass in the Storybook browser runner.
- Prettier passes on every changed file. `format:check` across the whole repository fails in this Windows clone because `core.autocrlf` checks files out with CRLF line endings. `test:size` fails as it already does on main: the patterns, domain and analytics entries are over budget.

## Limitations

- Brentwood does not decide which academic years, patterns, delivery modes, sites, admission kinds, price models, refund policies or funding sources exist, or which dates, amounts and capacities are valid. The host supplies the options and owns validation and persistence.
- Adopted academic-year dates show the host's kind text as given; dates are formatted in the reader's locale.
- Not yet independently reviewed, promoted or adopted by Becomuna.
