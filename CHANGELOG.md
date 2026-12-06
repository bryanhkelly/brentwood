# Changelog

Brentwood follows [Semantic Versioning](https://semver.org/) once a stable version is approved. Until then every release is a `1.0.0-alpha.N` candidate and any change may be breaking; this file records the ones consumers need to act on.

## Unreleased

Not covered by the December 4, 2026 approvals, which apply to the ff793e5 pin. See [docs/OPEN-GAPS.md](docs/OPEN-GAPS.md).

### Added

- Dark theme (`data-theme="dark"`, or `"system"` to follow the operating system) and compact density (`data-density="compact"`). All token contrast pairs are tested in both themes.
- `BrentwoodProvider`, `useBrentwood` and `defaultStrings`: locale, time zone and interface strings for core components.
- Core components: `Link`, `Popover`, `ProgressBar`, `Spinner`, `NumberField`, `SegmentedControl`, `Toolbar`.
- `ContextTray` is the canonical drawer: `description`, `footer`, `side` and `size` props.
- `tokens.json` package export (DTCG 2025.10, dark values under `$extensions`).
- `fonts.css` package export.
- Catalog schema 2: every export has a `layer` (core, pattern, domain, analytics) and a `stability`.
- Menu typeahead, Home/End and Tab-to-close. Combobox and multiselect share listbox keyboard handling and floating placement.
- Tooling: ESLint (with jsx-a11y), Prettier, Node unit tests, cross-browser Storybook runs, adaptation capture (dark, compact, text spacing, 200% text) and a visual diff against the last green main capture.

### Changed

- **Fonts are separate files.** `styles.css` imports `fonts.css`, which references WOFF2 files under `dist/fonts/` instead of embedding them. Bundlers must copy the referenced font files (Vite, webpack and Next.js do this by default). `styles.css` dropped from about 420 KB to about 59 KB.
- **Story-only utility classes are no longer shipped.** Tailwind now scans only component and library source. 37 classes used only by stories were removed from `styles.css`. Applications must not rely on Brentwood's stylesheet for their own utility classes.
- **Multiselect selected-list name** is now "Selected {field label}" (for example "Selected Roles") and can be set with `selectedLabel`. Tests that queried the old name need updating.
- Toasts announce through two always-present live regions (assertive for danger, polite otherwise) instead of a role on each toast.
- `RecordedTime` and `formatRecordedTime` take the locale and time zone from the provider.
- The ESM output starts with `"use client"` so React Server Component frameworks treat Brentwood components as client components.
