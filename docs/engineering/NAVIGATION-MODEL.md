# Navigation model standard

Brentwood owns how product navigation is organized: which destinations exist, how they are grouped and named, and which pages each one owns. Becomuna owns which destinations a session may see and where they point. Both repositories describe navigation with the same model, so a change to it can be compared, reviewed and tested in one shape.

## The model

Navigation is data, not page code.

| Term         | Meaning                                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Group        | A labelled section of the left navigation, in display order. A group with no visible destination is not shown.                                   |
| Destination  | One navigation item: a stable `id`, a label, a `ProductIcon` name, its own address and the rule that decides whether a session sees it.          |
| Address      | The destination's own route. Every path under it belongs to the destination.                                                                     |
| Owned routes | Route patterns outside the address that still belong to the destination, such as a session page under Sessions.                                  |
| Shell route  | A route reached from the shell rather than the left navigation: the account menu, the notification bell, redirects, or links inside other pages. |

## Rules

1. **Every route has one owner.** Each authenticated route belongs to exactly one destination, by address or by an owned pattern, or is listed as a shell route. A route with no owner is a navigation defect.
2. **One current destination.** The current destination is the one whose address matches the path most specifically. When no address matches, the destination that owns the route is current. Detail pages never highlight two items.
3. **Shell routes stay out of the left navigation.** Personal account pages, notifications and redirects are not destinations.
4. **Few primary destinations.** A persona sees the destinations for its daily work, usually three to seven. Areas an administrator visits occasionally sit under one owning destination with section navigation, not as separate items.
5. **Labels use the person's words.** Name what people do or look at (Calendar, Classes, Messages), not internal concepts, workstreams or data-model names.
6. **Icons tell destinations apart.** Two destinations in one group do not share an icon unless they are the same kind of thing.

Becomuna enforces rules 1–3 by test. Rules 4–6 are review criteria: existing navigation that does not meet them is recorded as a gap, not hidden.

## Implementations

- **Reference application:** `apps/reference/primary-navigation.ts`. `primaryNavigation(persona)` lists each persona's destinations. `currentPrimaryPath` assigns every route kind to one owning destination.
- **Becomuna:** `apps/web/src/navigation-model.ts` holds the groups, destinations, visibility rules, owned routes and shell routes. `workspace-navigation.tsx` projects them for a session. `tests/navigation-model.test.ts` fails when a registered route has no owner or a shell route is also a destination.

The reference application shows the intended persona navigation. Becomuna's model currently keeps its existing capability-based destinations. Bringing Becomuna to the persona destinations (rule 4) is a change to its model data, reviewed against this standard.
