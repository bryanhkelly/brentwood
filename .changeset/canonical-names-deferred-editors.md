---
"@becomuna/brentwood": minor
---

Canonical component names, on-demand editors and locale-aware report values.

#### Added

- **Canonical names.** 24 components and types have new names that describe their job, for example `Drawer` (was `ContextTray`), `Panel` (`WorkspacePanel`), `Avatar` (`PersonMark`), `MultiSelect` (`Multiselect`), `Timestamp` (`RecordedTime`), `MetricCard` (`StatCard`) and `RichContentViewer` (`RichContent`). The full map is in `scripts/component-names.mjs` and [COMPONENT-NAMING](../docs/COMPONENT-NAMING.md). The old names still work: each is a deprecated alias of the same component, so behavior, styling and story IDs are unchanged.
- **Report currencies and locale.** Report measures accept `format: "currency"` or `"signed-currency"` with an explicit ISO 4217 `currency`. Numbers, percentages and currency follow the `BrentwoodProvider` locale; currency is never inferred from the locale or converted. An unsupported currency code shows "Unavailable" instead of a wrong amount. `usd` formats are unchanged.

#### Changed

- **`RichContentEditor` and `ImageCropper` load their editing controls on demand.** The first render, including server rendering, shows a loading state next to the read-only preview; the controls appear once their module loads. If the download fails, a retry action reloads it without a page refresh. Errors inside the editor itself are no longer hidden: they reach your application's error boundary. `RichContentViewer` and read-only editors stay synchronous.

#### Migration

1. Optional now, required before the aliases are removed: rename imports using the map above. From a Brentwood checkout, `node scripts/migrate-brentwood-names.mjs <app-checkout> --check` lists affected files and `--write` renames imported bindings only (strings and unrelated identifiers are untouched). Editors also flag the old names as deprecated.
2. Tests that query editor or cropper fields immediately after render must wait for them (for example `findByRole` instead of `getByRole`).
3. Your bundler must support dynamic `import()` (Vite, webpack 5, Next.js and esbuild do).
4. Report specs that used `usd` keep working. To show another currency, use `currency` or `signed-currency` and set `currency`.
