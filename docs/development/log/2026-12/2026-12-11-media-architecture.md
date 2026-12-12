# MEDIA canonical image and timed-playback slice — 2026-12-11

Source baseline: `0671428230e3708477fa99565e9db798a01a78b3`. No open pull requests existed when the assignment was retrieved. The registered MEDIA work remains queued in the coordinator state; this slice does not retire it or claim integrated acceptance.

## Inventory and architecture

The source inventory covered `media-assets`, `media-image`, `instructional-media`, `file-uploader`, `file-selection-field`, `image-cropper-model`, `image-cropper-fields`, `workspace-panel`, `record-layout`, `profile-layout`, `activity-hero-frame`, `credential-card`, `dashboard-widgets`, `link-sharing`, `facilitated-learning`, `learner-class-page`, their consumers, stories, reference compositions, public entries, catalog guidance, capture cases and package freeze.

Thirteen product `<img>` implementations were consolidated into `MediaImage`: activity covers (1), credential artwork (1), dashboard imagery (3), QR presentation (1), gallery/preview imagery (2), profile editorial media (1), record attribution/header/card imagery (3), and avatar photography (1). `MediaImage` is the sole product owner of raster source rendering, six intentional proportions, cover/contain fit, clamped focal position, intrinsic dimensions and missing/failure fallback. Existing public cover props remain the consumer contract but now share `MediaFit` and `MediaFocalPoint`; no consumer-specific crop or fit implementation remains.

Deleted internal duplication: `PersonPhoto`, header-local focal normalization/object positioning, card-local fit/ratio/object positioning, activity-cover error duplication, and direct QR/gallery/preview/profile/credential/dashboard image rendering. `ImageUploader`, `FileUploader`, `AttachmentCollection`, `DocumentPreview`, `ImageCropper`, `SharedPlaybackControls` and the native `InstructionalMedia` remain distinct canonical capabilities, not replacements for one another.

`MediaChapterList`, timed `MediaTranscriptLine` entries and synchronized seeking are shared by `AudioPlayer` and `InstructionalMedia`. A caller-observed instructional `startTime` supports resume presentation without persistence or progress inference. Facilitator-controlled video disables independent chapter and transcript seeking. The reference class and instructional workspace consume these same contracts.

`ReferenceWebsiteRenderer` retains its two direct images as the explicit owner-authorized, separately styled public website preview exception. It is outside the authenticated product component scan and was not given a competing product wrapper.

## Automated and rendered evidence

Focused Chromium Storybook verification: 32 tests passed across `media-assets.stories.tsx`, `instructional-media.stories.tsx` and `record-layout.stories.tsx`; the separate learner-class reference run passed 14 tests. New interaction coverage proves clamped focal position, intrinsic dimensions, transparent-logo containment, missing/failed imagery, audio and video chapter seeking, active transcript synchronization, and resume position. Existing activation, captions, playback, recovery, upload, crop, pagination, cover failure and RTL-sensitive record coverage remains active.

`tests/media-architecture.test.mjs` supplies positive detector fixtures and rejects direct product images, consumer-owned object fit and consumer-owned focal positioning outside `MediaImage`. It also requires the shared chapter/transcript and facilitator-control boundaries. The `media-geometry` scenario was added to the existing capture matrix for 320, 390, 768, 1280 and 1440 widths. Screenshots are evidence for review, not self-approved visual acceptance.

A pre-existing `EnrolledClassCard` story failure on the source baseline was repaired in its owning component: resume cards again render the authoritative percentage and progressbar without duplicating the supplied activity description.

The installed-package smoke test passed: 670 catalog exports, public API partitioning, SSR, declarations, production consumer bundling, packaged fonts/styles, and keyboard/layout behavior at 320 and 1280 widths. The static Storybook build passed. The complete Chromium Storybook rerun passed all 166 files and 688 tests. A stale featured-learning assertion was corrected to query the region by its actual visible activity heading, `Working with AI`, rather than the class name; its focused file passed 7/7 before the full rerun. The targeted capture produced 15 screenshots across `media-geometry`, `image-assets` and `learner-class-pilot` at 320, 390, 768, 1280 and 1440 widths; every result has an empty runtime-error list and zero document overflow. All 15 were inspected. The 1280 learner-class full-page image shows displaced sticky shell/header chrome that is not present in the 1440 capture; this remains a visual-review question, not an author-approved result.

Reference evidence is mixed. The complete-run attempt passed public sign-in, home personas, adult credentials, Ask integration, learner dashboard/workspace primitives, staff dashboards/records and administration routes before its preview became unavailable. Page patterns and entity headers then passed in isolated runs. The cross-workspace learner journey still fails and its preview becomes unavailable, so the overall reference-browser gate is not green.

## Remaining gates and disposition

`npm run check` passed documentation, lint, formatting, naming, 204 foundation tests, 666 unit tests, typecheck, library/catalog build and package publication checks before stopping at `test:size`. The unchanged baseline and this slice both fail the owner-approved 150 kB whole-library budget: 193.8 kB and 195.2 kB respectively. Core (49.525/49.5 kB), patterns (160.622/160 kB) and domain (69.43/68 kB) also exceed their limits in this slice; their baseline measurements were 49.496 kB, 159.475 kB and 67.891 kB. Budgets were not raised or weakened. Baseline CI run 48887896627 was already red in verify, performance, reference-application and all five cross-browser Storybook jobs; these are baseline facts, not evidence of MEDIA acceptance.

Independent API/architecture/rendered review, exact-revision CI and integration-owner acceptance are still required. New and changed views have no author self-approval in `approved-visual-changes.json`.

This slice does not claim completion of every MEDIA scenario. Timecode-triggered assessment interruption/resumption, specialized playback-rate/pinned/PiP capability coverage beyond native controls and existing focused-class behavior, large media-library stress evidence, real assistive-technology results, and the complete consumer/product acceptance matrix remain subject to the registered assignment and integrated review.
