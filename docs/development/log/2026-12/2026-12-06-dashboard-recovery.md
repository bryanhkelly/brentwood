# Role dashboard recovery, first pass

## Meaningful changes

Baseline `460b1c43119554feae0ee62e71bcacb3d36ac5d8`. Restored a token-owned welcome header variant, compact calendar option and role-specific shortcut slots; enriched learner tasks, grade and community previews, schedule and announcement projection; added guardian and teaching shortcuts and personalized context. Added the permanent dashboard experience standard. Reused existing dashboard components and shared pilot data. No API changes or new named public exports.

## Verification

Source and historical reference inspected; existing learner story extended and compact-calendar interaction covered. First CI revision `10e1a8a35796d2de262e50df89035c2befeaaeee` passed reference design audit, reference state tests, reference build and performance build/size. Documentation link corrected and browser assertions updated to reflect welcome headings. Final revision requires complete CI and visual review.

## Remaining work

Full historic role and multi-program parity, richer shared synthetic scenarios, context-preserving record-level assignment handoffs, approved wallpaper, other operational and executive compositions, and complete visual and accessibility acceptance.

## References

- [Dashboard standard](../../../product/DASHBOARD-EXPERIENCE-STANDARD.md)
- [Historical dashboard](https://github.com/bryanhkelly/can-os/blob/db9c2de072b98ddb6bbfaca253315a269e6c01f3/src/components/workspace/dashboard-home.tsx)
