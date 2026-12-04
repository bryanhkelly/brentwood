# Acceptance evidence

Baseline d68f77b had successful design-system push verification. V7-01 adds Storybook interaction scenarios for multiple selection, size/type/count rejection, drop, cancellation, removal/reselection, progress, retry, history and read-only actions, plus a responsive capture case. New code is not accepted until exact-head CI and visual inspection. No local/browser result is asserted here.

V7-01 first CI run 47330157389: 55 foundation tests and package/typecheck/Storybook build passed; 263 of 264 browser tests passed. Drop test used an invalid DataTransfer object; corrected on 2aa36dd. V7-02 adds five media stories, including crop/selection/upload, image failure, document navigation, transcript and visual capture. Exact-revision results pending.

V7-01 second run 47330483682: browser drop test still failed because the target was the native input and immediate lookup occurred before controlled updates; named the drop region and wait for rendered rejection on fbd3647. Integrated into the media branch at 9566e79. V7-03 adds five stories and responsive capture; safe text/link rendering, editing, ordering, removal, comparison and read-only coverage. No exact-head acceptance claimed.

V7-01 third run 47330950927: drop test still failed; switched to native bubbling DragEvent dispatch and retained the same type/count assertions, integrated across dependent branches. V7-04 adds structured form stories for decimal drafts, validation, conditional fields, stable repeating rows and read-only presentation; responsive capture added. Exact-head results pending.

V7-01 and V7-02 latest browser interaction suites passed and reached visual capture. V7-03 accessibility checks flagged reorder labels that did not contain the visible action text; fixed accessible names and owning test. V7-05 adds five stories covering retained search selections, tag assignment, hierarchical selection, relationship selection and restricted/read-only actions, with visual capture. Exact-head acceptance pending.

V7-01 through V7-03 exact-head GitHub verification passed, including automated capture. Separate Cloudflare deployment checks failed; manual visual acceptance pending. V7-06 adds five scheduling stories and a responsive capture case. No exact-head acceptance claimed yet.

V7-04 and V7-05 completed GitHub verification successfully. V7-07 adds five communication stories for controlled composition, retry, retained attachments, delivery status, announcement preview and notification preferences; responsive capture added. Exact-head verification pending. Cloudflare checks and manual visual acceptance remain outstanding.

V7-08 adds five stories covering column ordering/visibility, saved views, partial result recovery, source mapping and export scope; automated responsive capture added. Exact-head verification pending. Cloudflare and manual visual acceptance remain open.

V7-08 initial CI failed TypeScript inference in the configurable-column story; explicit DirectoryTable row type committed at 339755a. V7-09 adds one interactive context directory story for grouped search, retained current label, unavailable options, empty state and focus restoration. Exact-head acceptance pending.

V7-10 adds four stories covering background job state, explicit cancellation/retry/review, retained information, partial response and empty operation list; responsive capture added. Exact-head verification pending. Cloudflare deployment and manual visual acceptance remain open.

V7-09 exact-head GitHub verification passed. V7-11 adds four stories covering version history, supplied field comparisons, review decisions with reasons/confirmation and evidence permissions; responsive capture added. Exact-head verification pending. Cloudflare and manual visual acceptance remain open.

V7-12 adds four stories (dynamic banner and dashboard composition, action permissions, recovery) and responsive capture. Existing banner interaction coverage retained. Exact-head verification pending. Cloudflare and manual visual acceptance remain open.

V7-11 exact-head GitHub verification passed. V7-14 adds five stories covering explicit link inspection, provider connection state, blocked embed fallback and restricted destinations, with responsive capture. Exact-head verification pending. V7-13 is not independently accepted. Cloudflare and manual visual acceptance remain open.

V7-15 adds five stories covering noncredit scores, zero versus missing, attendance permissions, assessment drafts and credential/learning states. Responsive capture added; exact-head verification pending. Cloudflare, joint reporting and manual visual acceptance remain open.

V7-16 targeted pass adds five stories covering layout selection, independent readiness, consent review and settlement independence; responsive capture added. Exact-head verification pending. Full legacy reconciliation, manual visual review, reporting coordination, Cloudflare deployment and main integration remain open.

Integration preparation: cumulative operational candidate compared with main: 24 commits ahead, zero behind, 43 changed files; V7-15 exact-head verification passed. All observed Workers Builds checks failed; Cloudflare dashboard logs and branch-protection settings are not accessible through the GitHub integration. Add existing credential-free Wrangler dry-run packaging command to CI to distinguish deployment packaging from provider-side build configuration. No change to deployment target, credentials or live site. File replacement at capacity adds an interactive regression. Exact-head acceptance pending.

V7-16 exact-head verify passed on 41d690f (run 47337020057). Consolidated 63ebe06 passed foundation, typecheck, build, package smoke, Storybook build and Wrangler dry run; browser and capture not yet confirmed. Visual choice gap refinement adds two components and three stories plus responsive capture. Fresh exact-head verification required. Actual provider deployment and manual visual review remain open.

Consolidation review: 63ebe06 passed complete GitHub verify (47337601015), including Wrangler dry run. V7-16 artifact 15842258504 supported initial visual inspection. Corrective pass addresses compact matrix labels, retired attendance codes, empty choice normalization, explicit score editing, retained query subtree identity, attachment status/focus and repeat announcements, locked composer drops, crop clipping, independently authorized exception edits, empty paginated recipients, integration announcements, stable banner timing and semantic native progress styling. Fresh exact-head verification required. Full manual acceptance and Cloudflare provider log access remain outstanding.

Visual identity revision a79373c passed exact-head GitHub verify (47338029742). Audio recovery and editor keyboard deletion review findings addressed in owning components with two new browser regressions: valid local PCM metadata, observed error, loading/ready retry and A/B/A source changes; keyboard deletion of first and final blocks with focus restored. No public API or dependency additions. Latest cumulative revision still requires exact-head verification and manual visual acceptance. Cloudflare provider failure is unresolved.

Integration: PR #20 merged at c850ef4, with all stacked commits preserved. Exact candidate run 47339165058 passed package and deployment dry run but failed one of 331 browser tests (AudioSourceRecovery: undefined numeric comparison). Repair the regression fixture with distinct valid WAV sources using the same MIME type, explicit missing-element failures and bounded metadata readiness checks. Fresh exact-head verification required; no claim of deployment or final acceptance.

Targeted legacy follow-up slice 1: three new public values, three types, five stories (search keyboard/recovery, copy failure/recovery, QR unavailable/recovery, visual capture). Exact-head CI and actual QR fixture review pending. Prior verified package remains pinned; no stable version lock.

Legacy slice 2: five new values, eight types, four stories covering expiry, accepted vs observed pairing, unavailable access, command capabilities, accepted vs observed playback and public display withdrawal. Responsive capture added. Exact-head verification pending; no stable lock. No new dependencies.

Navigation/sharing 8ac6ded passed complete GitHub verification (47342529847). Copilot identified focus loss when search retry removes the retry control; corrected and covered with keyboard-only recovery. Added real PNG fixture and revoked access test, plus separate public prompt composer/private learner response with accepted-versus-observed state. Fresh cumulative CI required; prior baseline remains pinned. Workers PR preview failure is not a confirmed production failure.

Cumulative 3dc5f58 verification failed TypeScript in facilitated-learning.stories.tsx: unsupported exact property on getByRole. Replaced with anchored regex. Added bounded survey scale, Alt+arrow matrix focus and annotation review/stale-anchor regressions (five stories including visual review). Exact-head CI required; previous stable candidate pin unchanged. Rich content range and reference work remains open.

Added passage formatting/resource-reference regression and cursor pagination regression. Intentional public type freeze update, no new runtime dependencies. Exact cumulative revision requires CI; prior package pin unchanged.

Run 47344268838 reported 345 passing / 2 failing browser tests: both annotation stories queried an accessible required label without its required suffix; corrected queries. Run 47344727614 passed typecheck/build but failed package freeze because PaginationProps was not re-exported from index; corrected entry export. Added four data-management values, five types, six stories and two captures. Fresh cumulative verification required; no claim of passing latest revision.

Final targeted non-reporting implementation slice: two public values, four types, five stories (folder paths, crop zoom, operational queue, artifact/workflow preview visual and access), one capture. Existing controls extended rather than duplicated. Fresh exact-head CI required; no merge or acceptance claim. Reporting reconciliation remains separate.

Run 47345227538 reached browser testing (352 passing, three failing: passage formatting and two annotation selection stories). Selection capture now observes native textarea select, keyup and pointerup; regressions set the native selection range and dispatch the selection-completion keyboard event, checking the quote/action before proceeding. This is a deterministic browser-event regression, not proof of manual keyboard/touch acceptance. Fresh cumulative verification required.

Run 47345717275 had 356 passing and four failing browser tests. Three selection failures were addressed by 772b28f. The fourth was the crop zoom story's unsupported user-event End emulation on a native range input. Replaced it with the native value setter and bubbling input event, retaining the actual controlled crop-width assertion. Manual slider keyboard and pointer acceptance remains separate. No production code or catalog expansion in this correction.

Run 47346145673: 357/360 browser tests, crop zoom passed; all earlier build/package/dry-run gates passed. Remaining three selection stories checked React-controlled state immediately after raw keyboard-event dispatch. Corrective candidate asserts the actual native range, awaits the resulting UI commit using waitFor, retains all quote, formatting, save and stale-revision assertions, and deduplicates repeated selection observations in the components. This is a targeted correction, not a verified root cause until the next run passes. No tests removed or bypassed.
