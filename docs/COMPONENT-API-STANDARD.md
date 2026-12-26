# Component contribution and API review standard

Every new public component, new public prop and changed prop meaning passes this review before it lands on main. It applies to all layers, including page compositions. [CONTRIBUTING.md](../CONTRIBUTING.md) covers process and maturity; [COMPONENT-NAMING.md](COMPONENT-NAMING.md) covers names; [COMPONENT-GUIDANCE.md](COMPONENT-GUIDANCE.md) and the catalog cover usage. This page is the API contract a reviewer checks against.

## 1. Admission: does it need to exist?

A proposal states, in the commit's development log or a decision entry:

1. **Scenario.** The user task, and the real compositions that need it. Two or more consumers is the default bar for a reusable component; with one, compose it locally from existing components. A complex experience that is legitimately unique (for example a live classroom or a guided authoring flow) may be admitted with one consumer when a decision entry records why composition from existing components is insufficient and which parts reuse canonical components. Do not create an abstraction only to satisfy the count.
2. **Registry search.** The canonical components considered (search `dist/catalog.json` and the [catalog story](../src/reference/component-catalog.stories.tsx)) and why none can be extended with one narrow prop. Extending the owner is the default answer.
3. **Layer.** Which entry point it ships from (see [Entry points](#7-layer-and-entry-point)). A component may depend only on its own layer and the layers below it.
4. **Owner.** The workstream responsible for it. Analytics-owned surfaces need intelligence agreement.

Rejected outright: a second implementation of an existing capability, a variant of an existing component created by copying it, a component named after the screen that first used it, and a component that owns business rules, persistence, authorization or data fetching. Those stay in the application.

## 2. Props

| Rule                                                                                                                                                                                                                                                                                    | Why                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Name props for meaning, not appearance: `tone="critical"`, not `red`; `emphasis="primary"`, not `filled`.                                                                                                                                                                               | Themes and density change the look; meaning survives.      |
| One closed union per visual axis, with these names: `tone` (semantic color), `size` (control size), `emphasis` (action rank), `presentation` (alternative layout of the same content), `kind` (discriminant of a data union). Do not add `variant`, `appearance` or `mode` to new APIs. | One vocabulary across 600 exports.                         |
| Booleans read as a state, default to `false`, and never encode two choices: `disabled`, `pending`, `hideLabel`. Two or more choices are a union.                                                                                                                                        | `show`/`hide` pairs and default-`true` booleans invert.    |
| Required props are the ones without which the component is inaccessible or meaningless (accessible names, `label`, `title`, the data). Everything else has a safe default.                                                                                                              | Misuse fails at type-check time.                           |
| Accept data, not markup, when the component owns the structure (`options`, `items`, `columns`); accept `ReactNode` slots (`actions`, `media`, `rail`) when the caller owns it.                                                                                                          | Structure stays consistent; content stays flexible.        |
| Do not forward arbitrary `className`/`style` to change foundation-owned spacing, typography, color or control size. `className` is for placement in the parent (margins, grid placement, shrink). Foundation-owned inline properties throw through `foundationStyle()`.                 | The audit tracks every override; new ones are regressions. |
| Use discriminated unions when props are mutually exclusive (`href` vs `onClick`, icon-only vs text). Do not document "pass one of".                                                                                                                                                     | The compiler enforces the contract.                        |

## 3. State and events

- A value-bearing control is **controlled**: `value` plus a change callback that receives the new value. An uncontrolled default is added only when a real consumer needs it, as `defaultValue`.
- New value callbacks are named `on<Thing>Change(value)` and receive the value, never the DOM event: `onValueChange`, `onQueryChange`, `onSelectionChange`. Native inputs that extend `InputHTMLAttributes` keep `onChange(event)`. Existing value controls that use `onChange(value)` are migration debt and keep it until their family is consolidated.
- Commands are `on<Verb>()`: `onSave`, `onRetry`, `onConfirm`. Return a promise only when the component presents pending state for it.
- Open state for overlays is controlled by the caller (`open`, `onOpenChange`). Focus entry, restoration and Escape belong to the component.
- Components never fetch, persist, navigate or read the URL. They render what they are given and report what the user did.

## 4. Accessibility contract

Each new component documents, and its story test asserts:

- Its role and accessible name source (visible label, `label` prop, or `aria-labelledby`), using native elements before ARIA.
- Its keyboard model, from [INTERACTION-CONTRACTS.md](INTERACTION-CONTRACTS.md), including focus order, focus restoration and Escape.
- Disabled, pending, invalid, read-only and empty states where they apply, as programmatic state, not color alone.
- Live-region behavior for status changes, and none for content the user did not trigger.
- Target size of at least 24 by 24 CSS pixels, reflow at 320 CSS pixels, and logical (start/end) placement so RTL works without overrides.

axe runs on every story; passing axe is necessary, not sufficient.

## 5. Visual contract

- Only tokens: color, space, type, radius, elevation, motion and control height come from the canonical stylesheet. No raw values, no arbitrary Tailwind values for foundation properties.
- Density, theme, direction and text scale come from the provider and attributes, never props on the component.
- Layout responds to the space the component actually has (container queries) unless it is the product shell.
- Every user-visible string comes from the provider's dictionary or the caller. No hard-coded English in shared components.

## 6. Required evidence

A change does not land without, in the same commit:

| Evidence                 | Requirement                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Owning story             | One story per meaningful state, with a `play` test asserting behavior, semantics and the accessibility contract above.                           |
| Usage guidance           | A per-component entry in [component-usage.mjs](../scripts/component-usage.mjs) for core and patterns components: use for, not for, alternatives. |
| Family guidance          | An entry in [component-guidance.mjs](../scripts/component-guidance.mjs); an unclassified public component fails catalog generation.              |
| SSR                      | Renders on the server without browser globals (`tests/ssr`).                                                                                     |
| Visual baseline          | The capture set covers it; intended pixel changes are recorded in [approved visual changes](../scripts/baselines/approved-visual-changes.json).  |
| Freeze and compatibility | `public-api-freeze.mjs` updated intentionally; removed or changed exports listed in the approved-breaks ledger with a reason.                    |
| Changeset                | Describes what consumers must change.                                                                                                            |

## 7. Layer and entry point

| Entry point                     | Contains                                                                        | May import                |
| ------------------------------- | ------------------------------------------------------------------------------- | ------------------------- |
| `@becomuna/brentwood/core`      | Provider, primitives, controls, overlays, feedback, layout primitives           | core                      |
| `@becomuna/brentwood/patterns`  | Reusable compositions: shells, records, directories, forms and workflow         | core, patterns            |
| `@becomuna/brentwood/pages`     | Complete product page compositions                                              | core, patterns            |
| `@becomuna/brentwood/domain`    | Education-specific compositions                                                 | core, patterns, domain    |
| `@becomuna/brentwood/analytics` | Reporting and intelligence (intelligence workstream)                            | core, patterns, analytics |
| `@becomuna/brentwood`           | Transitional aggregate of the four layers; page compositions ship from `/pages` | —                         |

`node scripts/check-component-boundaries.mjs` (CI verify) enforces the import direction and that each entry point exports only its own layer. The catalog's `layer` field decides which entry point exports a component.

## 8. Review record

The reviewer is not the author. The review is recorded in the slice's development log as:

```md
API review: <reviewer> — admitted | changes requested — <revision>

- Admission: scenario, registry search, layer
- Props, state and events: conforms | exceptions with reason
- Accessibility contract: asserted in <story>
- Evidence: story, usage, SSR, visual, freeze, changeset
```

An exception to any rule above is a decision entry in [DECISIONS.md](DECISIONS.md), not a silent deviation.
