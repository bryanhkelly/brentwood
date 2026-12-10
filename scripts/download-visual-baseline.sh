#!/usr/bin/env bash
# Downloads the screenshots of the newest push to main whose verify job passed into
# visual-baseline/ and records that run id in $GITHUB_ENV as BRENTWOOD_VISUAL_BASELINE_RUN,
# which scopes approvals in scripts/baselines/approved-visual-changes.json.
# It does not depend on later jobs (consumer, audit), so one red job does not block every change.
set -euo pipefail
baseline=""
for run_id in $(gh api "repos/$GITHUB_REPOSITORY/actions/artifacts?name=verification-evidence&per_page=100" \
    -q '.artifacts[] | select(.expired == false and .workflow_run.head_branch == "main") | .workflow_run.id'); do
  [ "$run_id" = "${GITHUB_RUN_ID:-}" ] && continue
  event=$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$run_id" -q '.event')
  verify=$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$run_id/jobs" -q '.jobs[] | select(.name == "verify") | .conclusion')
  if [ "$event" = "push" ] && [ "$verify" = "success" ]; then baseline=$run_id; break; fi
done
if [ -z "$baseline" ]; then
  echo "Baseline unavailable"
  exit 0
fi
echo "Visual baseline: run $baseline"
echo "BRENTWOOD_VISUAL_BASELINE_RUN=$baseline" >> "$GITHUB_ENV"
gh run download "$baseline" --repo "$GITHUB_REPOSITORY" -n verification-evidence -D visual-baseline || echo "Baseline unavailable"
