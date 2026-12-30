# Content standard

How Brentwood and the reference application speak to people. `npm run copy:check` blocks the system words and machine dates below in library, story and reference source. It cannot judge tone, so review wording as you review layout.

## Write for the person on the page

- Say what the person can see or do. Leave out how the system works.
- Use short sentences and everyday words. Prefer "Saved" to "The server accepted the record".
- Say what happens next. "Your registrar will review this" is better than "Pending review state".
- Label a button with its result: "Send invitation", not "Submit command".
- When something fails, say what happened and what to try.
- Keep limits that affect a decision, such as "Watching a video does not count as attendance".
- Keep "(simulated)" and "example" where nothing real happens.

## Words

| Do not write                             | Write                           |
| ---------------------------------------- | ------------------------------- |
| canonical, projection, lineage, readback | leave out, or name the source   |
| authorized (as a plain adjective)        | approved, or leave out          |
| entitlement                              | access                          |
| actor, subject, represented learner      | you, or the person's name       |
| deployment                               | site program, or "at your site" |
| revision (of content)                    | version                         |
| command center                           | home                            |
| state (of a record)                      | status                          |
| person ID, class ID                      | a choice of names               |

System words stay in code, developer documentation and API types. Analytics-owned wording follows the [analytics contract](ANALYTICS-CONTRACT.md).

## Statuses

Use `StatusBadge` for a record's status. `src/components/ui/status-vocabulary.ts` gives each known word one color and icon, so "Pending" looks the same everywhere. Write statuses in sentence case. Add a new word to that list once; do not choose a color on a page.

## Dates and times

Use `formatDate` with a purpose, never a hand-written format:

| Purpose      | Example                  | Use                                   |
| ------------ | ------------------------ | ------------------------------------- |
| `date`       | Dec 7, 2026              | Records. The default.                 |
| `day`        | Dec 7                    | Only where the year is already clear. |
| `weekday`    | Mon, Dec 7               | Agendas and schedules.                |
| `full`       | Monday, December 7, 2026 | A heading for one day.                |
| `month`      | December 2026            | A heading for one month.              |
| `shortMonth` | Dec 2026                 | Chart and table labels.               |
| `time`       | 9:00 AM                  | A time beside a known day.            |
| `dateTime`   | Dec 7, 2026 · 9:00 AM    | When something happened.              |

This is a shared formatter, not a design token. A token is a fixed value; a date depends on its value, language and time zone.

## Choosing records

People choose a person, class or policy by name. The control saves the ID. Never ask anyone to type or read an ID. The application supplies only the records that person may use.

## Review

Legal, consent, custody, safety and credential wording needs review by the policy owner before release. A passing check is not that review.
