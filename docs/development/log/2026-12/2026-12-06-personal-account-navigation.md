# Personal account and navigation

## Meaningful changes

Owner-authorized account information architecture and reference-only composition using existing Brentwood exports. The global avatar/account menu owns profile, account settings, memberships, preferences, scenario reset and sign-out. Account routes have their own grouped navigation and a return-to-workspace link. Professional profile editing and educator affiliations move to account-owned paths, without compatibility aliases; public faculty profiles remain distinct. Notification delivery preferences are separate from the notification inbox. Site and faculty detail, proposal review, website branding, managed links and course detail are contextual under existing site, faculty, Launch Studio and catalog/curriculum experiences. Personal learning activity and marketplace purchase are linked from account-owned experiences. No production API, authentication, authorization or data storage is added.

## Source reconciliation

CAN OS baseline e8a513cded5e3140551f92e2ef464444b49f3324: `docs/product/MY-CAN-UNIVERSAL-ACCOUNT.md`, `src/routes/account.index.tsx`, `src/routes/account.sessions.tsx`, and `src/components/shell/WorkspaceAccountMenu.tsx`. Preserve the distinction between one account, verified membership, preferences, favorites and purpose-limited contact consent. Account access lifecycle stays a separate security task. Brentwood uses existing PersonProfilePage, RecordHeader, ProductShell, Avatar, DropdownMenu, Panel, Field and controls. No new public exports or styling overrides.

## Verification and limits

Browser assertions cover account navigation, local save/reload, notification preferences, profile projection and existing sign-out/reset through the menu. CI and actual visual capture still require execution. Connected applications, verified security methods, actual account sessions, privacy enforcement, payment records, account export and consent actions are not production implementations. Regional formatting and theme/density are reference UI preferences; other preferences are examples, not downstream policy enforcement. Account state is isolated by fictional persona. No backend changes. Base revision db1b1cf8ee5f5f4c6a79b03d4dc73b8780bcf462.

## Reconciliation

The initial reference application test, TypeScript/Vite build and Chromium journey passed in workflow run 47729910582, as did documentation checks and lint. Overall verification stopped at formatting (including preexisting drift). Reconciled concurrent licensing, procurement, shared communication and reference design changes against current main and applied the matching formatter hunks without overwriting those changes. Catalog consolidation paths reflect the new account-owned destinations. Reverification is required for the reconciled revision.

## Follow-up review

Preserved sponsored-opportunity and facility-readiness work on main, removed obsolete fixture imports, separated private personal edits from professional publishing, made the notification inbox discoverable across personas while withholding learner-only feed entries from other personas, and moved site commercial agreements under faculty management. Verification pending for the new revision.
