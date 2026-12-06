# Enterprise directory reference

Baseline: `1f33d68223a9e3acfc9b7d11c96572e48cb12188`. The owner requested a higher-quality people directory with avatars and trailing menus. Microsoft Fluent persona and menu patterns informed the design; no external UI library was introduced.

- Extended DirectoryTable with opt-in canonical overflow actions, preserving existing inline callers.
- Reused Avatar, OverflowMenu, DirectoryPage and DirectoryTable in the exported PeopleDirectoryPage. Storybook now consumes the page. Person status and secondary identifiers are supplied by the owner; fixtures are fictional. The current Becomuna people projection may not include authorized photo or email, so those are optional.
- Preserved the existing story ID and extended keyboard/menu interaction coverage. Updated capture readiness to the named main landmark.
- Previous revision passed verify and all cross-browser jobs but failed whole-library budget (100.9 kB vs 100 kB) and strict visual comparison. Do not relax these gates or approve a release. New revision requires verification and owner visual review. No Becomuna change.
