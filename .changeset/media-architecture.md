---
"@becomuna/brentwood": minor
---

Unify product imagery and timed media navigation.

- Added `MediaImage` as the canonical raster-image primitive, with intentional aspect ratios, cover/contain fit, clamped focal points, intrinsic dimensions, responsive source attributes, and missing/failure fallbacks.
- Added `MediaChapterList` and seekable, synchronized transcript lines to `AudioPlayer` and `InstructionalMedia`.
- Added an optional caller-observed `startTime` for instructional resume positions. Applications still own persistence and learning progress.
- Migrated Brentwood avatars, record covers, entity cards, profiles, dashboards, credentials, galleries, previews, and QR imagery to the canonical image primitive. Facilitator-controlled video disables independent chapter and transcript seeking.
