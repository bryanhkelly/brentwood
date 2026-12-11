# Action-first learner home refinement — 2026-12-11

Owner-directed refinement of the existing student, adult learner and older adult learner dashboards. Source implementation began at 6f1aa591cf0487e225ef1d3b6d20fd97a53a764f and was refined in the commit containing this entry.

- Reused LearnerDashboardPage, LearnerResumeHero, ActivityHeroFrame, EnrolledClassCard, DashboardTaskQueue, DashboardTimeline, standard typography, buttons, links, layout and existing artwork. No new design component, public export, consumer CSS or style override.
- Activity-first hero, direct assignment revision destination where applicable, chronological calendar-derived agenda, no duplicate assignment rows between agenda/featured revision/task queue, other enrolled classes before recognition. The full calendar remains available. Routine active-class and learner-home progress bars become meaningful textual completion information.
- Preserve class-focused My Learning resume and existing staff/operational/executive dashboard behavior. Do not invent activity durations or artwork.

Verification: committed source diff inspected. Owner explicitly directed deferral of checks until Becomuna integration; no build, Storybook, browser, screenshot or independent acceptance claimed. Existing verification workflows and gates remain unchanged. The prior main revision had failing performance and screenshot comparison jobs, with the reference application job passing. Reconcile remaining acceptance evidence at integration.
