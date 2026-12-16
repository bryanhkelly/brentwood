# Screen-reader checklist

Automated checks (axe on every story, keyboard interaction tests, adaptation captures) cannot tell whether a control is announced well. A person runs this list before a candidate is promoted and records the result in [OPEN-GAPS.md](OPEN-GAPS.md).

Pairings: **NVDA + Firefox** and **JAWS + Chrome** on Windows, **VoiceOver + Safari** on macOS and iOS. Use the Storybook stories named in the table. Mark each cell pass, fail (with a note) or not run.

| Control (story)                                            | Expected                                                                                                           | NVDA + Firefox | JAWS + Chrome | VoiceOver + Safari |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------- | ------------- | ------------------ |
| Button, loading (Button / Loading)                         | Name, then "busy" while loading; name unchanged                                                                    | not run        | not run       | not run            |
| Link, external (Core controls / Links)                     | Link name plus "opens in a new tab"                                                                                | not run        | not run       | not run            |
| Combobox (Enterprise interactions / Selection)             | Label, "combo box", collapsed/expanded; active option and position announced while arrowing; no match message read | not run        | not run       | not run            |
| MultiSelect (Enterprise interactions / Selection)          | Each chosen value announced with its remove button; "Selected Roles" list named                                    | not run        | not run       | not run            |
| DropdownMenu (Enterprise interactions / Menus)             | "menu" with item count; typeahead lands on the item and reads it                                                   | not run        | not run       | not run            |
| Popover (Popover / Interactive)                            | Trigger expanded state; dialog name on open; focus returns to trigger on Escape                                    | not run        | not run       | not run            |
| NumberField (Core controls / Number entry)                 | "spin button", value, min and max; new value read after arrow keys                                                 | not run        | not run       | not run            |
| SegmentedControl (Core controls / Segmented)               | Group name, radio, "n of m", checked state                                                                         | not run        | not run       | not run            |
| Toolbar (Core controls / Toolbar keyboard)                 | "toolbar" with its name on entry; one Tab stop                                                                     | not run        | not run       | not run            |
| ProgressBar and Spinner (Core controls / Progress)         | Name and percent; indeterminate read as busy, not 0%                                                               | not run        | not run       | not run            |
| ToastRegion (Enterprise interactions / Toast live regions) | Danger toasts interrupt; others wait; each read once                                                               | not run        | not run       | not run            |
| Drawer (Context tray / Sides, description and footer)      | Dialog name and description on open; focus contained; returns on close                                             | not run        | not run       | not run            |
| Modal / long content and mobile sheet                      | Visible name and description; keyboard-accessible scroll body; persistent actions; Escape and focus return         | not run        | not run       | not run            |
| SupplementalPanel / shared chrome and dismissal            | Region name and description; action names; nonmodal Escape and close behavior                                      | not run        | not run       | not run            |
| FormErrorSummary (Enterprise interactions / Feedback)      | Summary heading read on submit; links move to fields                                                               | not run        | not run       | not run            |
| ProductShell (Product shell / Visual review)               | Skip link first; landmarks named; current page announced                                                           | not run        | not run       | not run            |

Also check once per candidate: page zoom to 400% at 1280px (reflow), Windows High Contrast on one shell and one form, and `dir="rtl"` on one form with a screen reader set to an RTL language.
