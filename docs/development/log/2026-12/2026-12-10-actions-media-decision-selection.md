# ACTIONS media and decision selection — 2026-12-10

Migrate ImageGallery and WorkflowDecisionFields to the existing SelectionCard radio contract. Preserve image preview, caller-owned choices, disabled decisions and their explanations, review validation and confirmation. Extend existing interaction tests for exclusive selection and accessible disabled reason. Apply exact formatter corrections for date-range and reference browser test.

Baseline `843fa9e8855805e1a8298f7beb1843f9d43873eb`; [CI 48535645364](https://github.com/bryanhkelly/brentwood/actions/runs/48535645364) had failed formatting and pinned performance, other jobs running at inspection. New revision needs exact CI, rendered review, downstream compatibility and independent acceptance. No new public component, token, dependency or budget change.
