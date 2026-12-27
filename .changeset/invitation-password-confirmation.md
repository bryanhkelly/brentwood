---
"@becomuna/brentwood": minor
---

`AccountAccessPage` takes `newPassword` for the `invitation` method, so an invited person sees the password rules, confirms the password and gets errors on the field. It replaces `credential` there, and `credentialLabel` is removed. `Field` takes `requirements`, a checklist whose items turn green as they are met. `newPassword.requirements` and `newPassword.confirmationRequirements` use it and replace the `newPassword.requirement` text.
