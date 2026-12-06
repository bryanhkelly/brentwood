---
"@becomuna/brentwood": minor
---

Dark theme, compact density, localization provider, new core controls and package hardening. Not covered by the December 4, 2026 approvals, which apply to the ff793e5 pin.

#### Added

- Dark theme (`data-theme="dark"`, or `"system"` to follow the operating system) and compact density (`data-density="compact"`). All token contrast pairs are tested in both themes.
- `BrentwoodProvider`, `useBrentwood` and `defaultStrings`: locale, time zone and interface strings for core components.
- Core components: `Link`, `Popover`, `ProgressBar`, `Spinner`, `NumberField`, `SegmentedControl`, `Toolbar`.
- `Drawer` (formerly `ContextTray`) is the canonical drawer: `description`, `footer`, `side` and `size` props.
- `tokens.json` package export (DTCG 2025.10, dark values under `$extensions`).
- `fonts.css` package export.
- Catalog schema 2: every export has a `layer` (core, pattern, domain, analytics) and a `stability`.
- Menu typeahead, Home/End and Tab-to-close. Combobox and multiselect share listbox keyboard handling and floating placement.
- Tooling: ESLint (with jsx-a11y), Prettier, Node unit tests, cross-browser Storybook runs, adaptation capture (dark, compact, text spacing, 200% text) and a visual diff against the last green main capture.

#### Changed

- **Fonts are separate files.** `styles.css` imports `fonts.css`, which references WOFF2 files under `dist/fonts/` instead of embedding them. Bundlers must copy the referenced font files (Vite, webpack and Next.js do this by default). `styles.css` dropped from about 420 KB to about 59 KB.
- **Story-only utility classes are no longer shipped.** Tailwind now scans only component and library source. 37 classes used only by stories were removed from `styles.css`. Applications must not rely on Brentwood's stylesheet for their own utility classes.
- **Multiselect selected-list name** is now "Selected {field label}" (for example "Selected Roles") and can be set with `selectedLabel`. Tests that queried the old name need updating.
- Toasts announce through two always-present live regions (assertive for danger, polite otherwise) instead of a role on each toast.
- `RecordedTime` and `formatRecordedTime` take the locale and time zone from the provider.
- The ESM output starts with `"use client"` so React Server Component frameworks treat Brentwood components as client components.

#### Migration

1. Make sure your bundler copies assets referenced from CSS (Vite, webpack 5 and Next.js do by default). If you serve `styles.css` without a bundler, also serve `dist/fonts/` next to it.
2. Search your app for Tailwind utility classes that only worked because Brentwood's stylesheet happened to include them, and add Tailwind to your own build if you rely on utilities.
3. Update tests that query the multiselect's selected list by its old name, or pass `selectedLabel` to keep a specific name.
4. Optional: set `data-theme` and `data-density` on `<html>`, and wrap the app in `BrentwoodProvider` with the user's locale and time zone.
