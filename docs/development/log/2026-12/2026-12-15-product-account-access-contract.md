# Product integration: canonical account access contract

## Meaningful changes

Owner-directed first product slice: login, shell, personal profile and settings. Extend the existing exported AccountAccessPage to represent the real Becomuna invitation registration command, retaining its established presentation and other modes. The caller owns invite validation, access-code policy, authentication and navigation. Add the native invitation interaction to the existing account-access story. No new component family, public export or visual capture case.

## Verification

Source changes only at this checkpoint; exact revision checks and independent visual acceptance are required. Existing main baseline 40db9f52d328de717edb3b3b97f4a39ec5a347d1 failed bundle-size and visual baseline gates. Those gates remain unchanged. Becomuna PR #181 implements native account routing, profile access and persisted settings using the existing approved package; adoption of the complete current AccountAccessPage awaits approved package promotion.

## Remaining work

Run canonical story, package, browser and visual gates; reconcile real reference and production account capabilities without synthetic production authentication. Maintain the active ecosystem workstream and existing ownership; no release promotion or gate waiver.

## References

- [Becomuna account foundation PR #181](https://github.com/bryanhkelly/becomuna/pull/181)
- [Account access story](../../../../src/reference/account-access-page.stories.tsx)
