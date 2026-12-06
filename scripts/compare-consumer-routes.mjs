import { readFileSync, writeFileSync } from "node:fs";
import { ROUTE_LIMITS, routeBudgetFindings } from "./route-budgets.mjs";
const [beforeArg, afterArg, out] = process.argv.slice(2);
const before = JSON.parse(readFileSync(beforeArg, "utf8"));
const after = JSON.parse(readFileSync(afterArg, "utf8"));
const delta = (a, b) => b - a;
const previous = new Map(before.routes.map((route) => [route.module, route]));
const routes = after.routes.map((route) => {
  const old = previous.get(route.module);
  return {
    module: route.module,
    before: old?.cold.javascript.gzip ?? null,
    after: route.cold.javascript.gzip,
    delta: old ? delta(old.cold.javascript.gzip, route.cold.javascript.gzip) : null,
    incremental: route.incremental.javascript.gzip,
  };
});
const initial = {
  before: before.initial.javascript.gzip,
  after: after.initial.javascript.gzip,
  delta: delta(before.initial.javascript.gzip, after.initial.javascript.gzip),
};
const report = {
  baseline: before.revision,
  candidate: after.revision,
  initial,
  routes,
  removedRouteModules: before.routes
    .filter((route) => !after.routes.some((next) => next.module === route.module))
    .map((route) => route.module),
  methodology: after.methodology,
};
const findings = routeBudgetFindings(report);
report.budgets = { limits: ROUTE_LIMITS, passed: findings.length === 0, findings };
writeFileSync(out, JSON.stringify(report, null, 2) + "\n");
console.log("Route performance comparison", JSON.stringify(report));
if (findings.length) {
  console.error("Consumer page budgets exceeded:\n" + findings.join("\n"));
  process.exit(1);
}
console.log("Consumer page budgets passed.");
