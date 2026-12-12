import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { calendarPracticeViolations, RETIRED_CALENDAR_PRACTICES } from "../scripts/calendar-practice-boundaries.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const agendaConsumers = [
  "src/components/workspace/collaboration-pages.tsx",
  "src/components/workspace/guardian-dashboard-page.tsx",
  "src/components/workspace/learner-dashboard-page.tsx",
  "src/components/workspace/site-leader-dashboard-page.tsx",
  "src/components/workspace/teaching-dashboard-page.tsx",
  "apps/reference/adult-learning-rail.tsx",
  "apps/reference/educator.tsx",
];

test("production sources have no retired calendar aliases or duplicate renderer", () => {
  for (const root of ["src", "apps/reference"]) {
    const directory = new URL(`../${root}/`, import.meta.url);
    for (const entry of readdirSync(directory, { recursive: true })) {
      const path = entry.replaceAll("\\", "/");
      if (!/\.tsx?$/.test(path) || /\.(?:stories|test)\.tsx$/.test(path)) continue;
      const file = `${root}/${path}`;
      assert.deepEqual(calendarPracticeViolations(read(file)), [], file);
    }
  }
});

test("every affected dashboard and contextual agenda uses the canonical AgendaList", () => {
  assert.match(read("src/components/workspace/schedule-week.tsx"), /export function AgendaList\(/);
  assert.match(read("src/components/workspace/schedule-week.tsx"), /export function WeeklyAgenda\(/);
  for (const file of agendaConsumers) assert.match(read(file), /<AgendaList\b/, file);
});

test("the boundary rejects each retired calendar practice", () => {
  assert.deepEqual(calendarPracticeViolations("<AgendaList entries={entries} />"), []);
  for (const name of RETIRED_CALENDAR_PRACTICES) {
    assert.deepEqual(calendarPracticeViolations(`const value: ${name} = retired;`), [name]);
  }
});
