# Universal home editorial and scoped intelligence, implementation pass

## Meaningful changes

Recovered the exact historical CAN OS wallpaper (Git blob 98482d64ff1e45e06d88809526bfb171fe6922cf), bundled through Brentwood CSS. Shared Home presentation uses the existing ProductShell and PageHeader; editorial rotation extends RotatingDashboardBanner. Every existing reference persona receives the hero and scoped reporting navigation, with a local-state measure summary and evidence charts. Existing Campaigns now supports an exclusive Dashboard hero placement with an inclusive display end date, frozen audience, cancellation and time-based local projection. Seasonal recognition, preferences and opt-in in-app notifications are simulated.

## Verification

Source reviewed at `4e29504b062166eaeb1ac15dac303365eb5f2e4b`; wallpaper blob matches the historical source. CI, browser, package and visual verification are required; none is claimed here.

## Remaining work

Production authorization and scheduling, multi-channel orchestration, campaign-specific artwork and CTA authoring, aggregate engagement measurement, adult and organization persona expansion, historical time series and detailed reporting filters and exports remain outstanding. No live API or analytics calculation code changed.

## References

- [Dashboard experience standard](../../../product/DASHBOARD-EXPERIENCE-STANDARD.md)
- [Historical CAN OS dashboard](https://github.com/bryanhkelly/can-os/blob/db9c2de072b98ddb6bbfaca253315a269e6c01f3/src/components/workspace/dashboard-home.tsx)
