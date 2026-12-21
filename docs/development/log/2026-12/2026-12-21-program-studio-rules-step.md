# December 21, 2026 — Program Studio: the Rules step

Program Studio's fourth step, Rules (attendance and requirements), was listed as upcoming. Becomuna needs it to record how attendance is taken, what learners must do to finish, further enrollment conditions and staffing answers. This adds it to `ProgramStudioPage`, built on `ea57646b` on the local branch `program-studio-rules`.

## Meaningful changes

- New public types in [the page source](../../../../src/components/workspace/program-studio-page.tsx): `ProgramAttendanceStyle`, `ProgramEligibilityRuleDraft`, `ProgramRulesDraft` and `ProgramStudioRulesStep`. `ProgramStudioCurrentStep` now includes the Rules step. They are added to the frozen type list in `scripts/public-api-freeze.mjs`.
- The step has four groups. Attendance asks how attendance is taken, each session or daily sign-in and sign-out, and is required. Finishing the program has an optional minimum attendance percentage, optional minimum hours and whether an assessment is required. Who else may enroll holds up to ten conditions. Each condition has a kind, a description and how it is checked, chosen from host-provided options, and can be removed. Staffing and curriculum has an optional learners-per-adult ratio and whether curriculum must be approved before classes start. A closing caption says requirements that follow from the answers are listed at Review.
- Each answer honors a blueprint rule the same way as the earlier steps: locked answers are disabled and explained, and suggested answers are marked. Without a form the step shows the `locked` notice.
- Messages for one condition's own fields come from `eligibilityErrors`, keyed by index. They show with the form's `eligibility` message after a submission attempt, or with a failed command. This is the same rule as the outcomes step's `credentialErrors`.
- The fixture validates the step locally, and saving What learners earn now opens Rules. The reference app's Program Studio route therefore reaches the new step. There are five new stories: Rules, RulesFilled, RulesErrors, RulesLocked and RulesPublished. The catalog requirements and component usage guidance describe the step.

## Verification

- These pass: typecheck, the reference app's typecheck, lint, docs check and tests, page contracts, naming, foundations, unit tests (1020), build, `test:publish`, `test:package`, `reference:pages` and `reference:design`.
- All 13 Program Studio stories pass in the Storybook browser runner, including the five Rules stories. Rules checks the required attendance answer and a condition's own messages, then saves. RulesFilled removes a condition and stops adding at ten. RulesErrors shows a failed save's messages on the second condition only. RulesLocked disables the locked answers and conditions.
- Prettier passes on every changed file. `format:check` across the whole repository fails in this Windows clone because `core.autocrlf` checks files out with CRLF line endings. This is not a content problem.
- `test:size` fails as it already does on main: the patterns, domain and analytics entries are over budget. The patterns entry is now 265.3 kB gzip against a 160 kB budget.

## Limitations

- Brentwood does not decide which condition kinds or checks exist, what ratio or minimums are valid, or which requirements follow at Review. The host supplies the options and owns validation and persistence.
- Not yet independently reviewed, promoted or adopted by Becomuna.
