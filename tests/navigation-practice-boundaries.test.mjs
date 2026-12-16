import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { checkNavigationPractices, isNavigationScope } from "../scripts/navigation-practice-boundaries.mjs";

function inspect(code, file = "apps/reference/fixture.tsx") {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const violations = [];
  checkNavigationPractices(source, file, (...args) => violations.push(args));
  return violations;
}

test("canonical navigation and current-page links remain allowed", () => {
  assert.deepEqual(
    inspect(
      `<>
        <ContentTabs label="Stages" selected={stage} onChange={setStage} tabs={tabs} />
        <nav aria-label="Settings">
          <Link href="#/a" aria-current={current ? "page" : undefined}>Account</Link>
        </nav>
        <nav aria-label="Actions"><Button onClick={save}>Save</Button></nav>
        <div aria-current={today ? "date" : undefined}>12</div>
      </>`,
    ),
    [],
  );
});

test("hand-built tab strips and button view switchers are rejected", () => {
  const found = inspect(
    `<>
      <div role="tablist" aria-label="Views"><button role="tab" aria-selected>One</button></div>
      <nav aria-label="Stages">
        {stages.map((item) => (
          <Button key={item} aria-current={stage === item ? "step" : undefined} onClick={() => go(item)}>{item}</Button>
        ))}
      </nav>
    </>`,
  );
  assert.equal(found.length, 3);
  assert.match(found[0][2], /ContentTabs/);
  assert.match(found[2][2], /GuidedSetupShell/);
});

test("playback position and calendar dates are not view switchers", () => {
  assert.deepEqual(
    inspect(
      `<nav aria-label="Chapters">
        <Button aria-current={active ? "time" : undefined} onClick={seek}>Intro</Button>
      </nav>
      <div aria-current={today ? "date" : undefined}>12</div>`,
    ),
    [],
  );
});

test("navigation owners, stories and analytics files are out of scope", () => {
  assert.equal(isNavigationScope("src/components/workspace/tab-list.tsx"), false);
  assert.equal(isNavigationScope("src/components/ui/pagination.tsx"), false);
  assert.equal(isNavigationScope("src/components/workspace/content-tabs.stories.tsx"), false);
  assert.equal(isNavigationScope("src/components/workspace/report-workspace.tsx"), false);
  assert.equal(isNavigationScope("src/components/workspace/launch-workspace-page.tsx"), true);
  assert.equal(isNavigationScope("apps/reference/main.tsx"), true);
});
