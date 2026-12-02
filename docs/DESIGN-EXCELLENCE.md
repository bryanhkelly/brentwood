# V7 design excellence

First refinement pass. Candidate until rendered visual review and verification on the resulting revision. Preserve the fixed product identity, square geometry, existing fonts and canonical presentation APIs. No partner themes or new runtime dependencies.

## Semantic color and severity

Each status has explicit foreground, accent (icon), border and background tokens. The warning surface is amber ivory rather than a brown opacity wash. The dark foreground remains readable; the accent has at least 3:1 contrast on its own surface. Borders are decorative, not the sole indicator of state. Keep status text and an icon; never convey severity through color alone.

| Family | Foreground | Icon accent | Border | Background |
| --- | --- | --- | --- | --- |
| neutral | `#475569` | `#64748b` | `#cbd5e1` | `#f8fafc` |
| info | `#104aa9` | `#135fdb` | `#bfdbfe` | `#eff6ff` |
| success | `#10724d` | `#10724d` | `#bbf7d0` | `#f0fdf4` |
| warning | `#92400e` | `#b45309` | `#fcd34d` | `#fffbeb` |
| danger | `#991b1b` | `#c93232` | `#fecaca` | `#fef2f2` |

Use neutral for draft or ordinary waiting; info for scheduled or active work; success for confirmed completion; attention for a real exception or risk; danger for actual failure or critical conditions. The application determines business state and severity. The existing StatusTone names and component props remain unchanged.

## Hierarchy and interaction

Instrument Serif remains the page and major-section voice. Routine dashboard panel titles use the existing DM Sans subheading role, consistent with WorkspacePanel. Reserve editorial typography for meaningful hierarchy. Filled primary/destructive buttons use darker hover surfaces rather than underlined button labels; preserve native focus, pending and disabled behavior.

## Acceptance and next passes

Review semantic families and button states alongside existing reference compositions, including at narrow widths. Verify exact-token contrast, compiled browser styles and full package CI. Next: shared density and surface rules; canonical icon vocabulary; metric hierarchy and dashboard compositions; learning and operational layouts. Do not lock V7 until rendered acceptance, accessibility and package checks are complete.
