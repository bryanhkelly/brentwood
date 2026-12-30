# Child and teen sign-up, username sign-in and past calendar days

Base revision: `0646b7b`.

## Meaningful changes

`AccountAccessPage` gains what Becomuna needs to let children and teenagers start an account:

- `age-check` asks for the birth date alone, without saying which age matters.
- `guardian-request` takes a child's first name and a parent's email, and nothing else.
- `registration.guardianEmail` asks a teenager who approves what they join.
- `acceptsUsername` lets the password form take the username a parent chose for a child.

Past days in the month calendar are less faded: their numbers measured 4.48:1 against a required 4.5:1. On a phone, a day no longer shows its small add button: it covered part of the next day.

## Verification

The account access and calendar stories pass locally, including three new stories. Results of the complete check are recorded with the promoted revision in Becomuna.

## Remaining work

Promote the package to Becomuna, which owns sign-up, a parent's approval and sign-in.

## References

- Owner direction, December 29, 2026: ask for a birthday, and have a child under 13 add a parent's email.
