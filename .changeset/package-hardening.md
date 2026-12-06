---
"@becomuna/brentwood": minor
---

Package and adaptation hardening.

- The ESM build is one module per source file, so bundlers drop unused components (importing only `Button` fell from 20.6 kB to 13.5 kB gzip). Import from `@becomuna/brentwood` only; deep imports remain unsupported.
- Type declarations use explicit `.js` paths and resolve under `moduleResolution` `node16`, `nodenext` and `bundler`.
- Right-to-left layouts: components use logical (start/end) spacing and positioning; Toolbar, ContentTabs and RecordMatrix reverse horizontal arrow keys in `dir="rtl"`; the switch thumb and the back icon mirror.
- Localization: every non-analytics component reads its built-in text from `BrentwoodProvider` (`strings.<namespace>.<key>`), overridable one key at a time with the new `BrentwoodStringOverrides` type. Scheduling weekday names follow the provider's locale.
- Windows High Contrast (forced colors): the selected segment, the active listbox option and the switch thumb stay visible.
