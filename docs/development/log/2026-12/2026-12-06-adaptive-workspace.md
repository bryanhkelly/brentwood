# Adaptive workspace foundation

Owner-directed integration into main of the two Adaptive Workspace commits (9844e11 and adabc4d). Existing PageFrame, DashboardLayout, RecordLayout and ProductShell own the changes. Wide and dashboard geometry now adapts to the allocated workspace; reading and standard form widths remain bounded. Five role dashboards use the dashboard frame. Reference appearance preferences persist per fictional persona for density, workspace width and navigation collapse. No backend or consumer style overrides were added.

PR 31 verification run 47753480989 passed reference application, page review and five cross-browser jobs; verify failed formatting and performance failed whole-library size (153.5 kB against the unchanged 150 kB budget). Main before integration (5715ed7; run 47755983193) already failed formatting, bundle size (153.6 kB), reference browser and cross-browser suites. Preserved concurrent changes to reference main, browser tests and ProductShell, and applied the known appearance-condition formatting correction. Exact integrated revision has not yet been verified. Local checkout unavailable due to GitHub DNS resolution failure.

Remaining: configurable/resizable contextual panes, focus mode, navigation grouping and personalization, exhaustive page classification, full regression and visual review. No release acceptance claimed.
