// Consumer page budgets. The candidate package is measured on the same Becomuna revision as
// the approved package, so growth is relative to what Becomuna ships today, not a guess.
// Limits come from the first measured comparison (December 6, 2026): initial JavaScript
// fell 2.2%, and the largest page grew 6.4% (intelligence, locale-aware report formatting).
export const ROUTE_LIMITS = Object.freeze({ initialGrowthPercent: 5, routeGrowthPercent: 10 });

const growth = (before, after) => ((after - before) / before) * 100;

/** Pages whose cold gzip JavaScript grew past the limit; new pages have no baseline to compare. */
export function routeBudgetFindings(report, limits = ROUTE_LIMITS) {
  const findings = [];
  const initial = growth(report.initial.before, report.initial.after);
  if (initial > limits.initialGrowthPercent) {
    findings.push(`initial JavaScript grew ${initial.toFixed(1)}% (limit ${limits.initialGrowthPercent}%)`);
  }
  for (const route of report.routes) {
    if (route.before === null || route.before === 0) continue;
    const change = growth(route.before, route.after);
    if (change > limits.routeGrowthPercent) {
      findings.push(`${route.module} grew ${change.toFixed(1)}% (limit ${limits.routeGrowthPercent}%)`);
    }
  }
  return findings;
}
