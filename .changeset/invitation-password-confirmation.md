---
"@becomuna/brentwood": minor
---

`AccountAccessPage` takes `newPassword` for the `invitation` method, so an invited person sees the password requirement, confirms the password and gets errors on the field. It replaces `credential` there, and `credentialLabel` is removed.
