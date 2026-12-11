import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { checkSectionPractices, isPageComposition } from "../scripts/section-practice-boundaries.mjs";

function inspect(code, file = "apps/reference/fixture.tsx") {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const violations = [];
  checkSectionPractices(source, file, (...args) => violations.push(args));
  return violations;
}

test("canonical sections and row title blocks remain allowed", () => {
  assert.deepEqual(
    inspect(
      `<>
        <PageSection title="Classes" href="#/classes"><CardCollection>{cards}</CardCollection></PageSection>
        <Panel title="Readiness"><RecordFacts items={facts} /></Panel>
        <Inline justify="between">
          <Stack gap="compact">
            <Typography as="h3" variant="subheading">Session attendance</Typography>
            <Typography as="p" tone="muted">Record attendance separately.</Typography>
          </Stack>
          <StatusBadge>Open</StatusBadge>
        </Inline>
        <Stack><Typography as="h3">Heading only</Typography></Stack>
        <StudioLayout
          navigationLabel="Content sections"
          navigation={<Stack><Typography as="h2">Content sections</Typography><ul>{items}</ul></Stack>}
        />
      </>`,
    ),
    [],
  );
});

test("hand-built section headings followed by content are rejected", () => {
  const found = inspect(
    `<>
      <Stack><Typography as="h2" variant="section">Classes</Typography><CardCollection>{cards}</CardCollection></Stack>
      <section aria-labelledby={id}><Typography as="h3">Notes</Typography>{notes}</section>
      <div><Typography as="h3">Prompt</Typography>{item.prompt}</div>
    </>`,
  );
  assert.equal(found.length, 3);
  assert.match(found[0][2], /PageSection/);
});

test("component internals and analytics-owned pages are out of scope", () => {
  assert.equal(isPageComposition("src/components/workspace/action-dialog.tsx"), false);
  assert.equal(isPageComposition("src/components/workspace/intelligence-pages.tsx"), false);
  assert.equal(isPageComposition("src/components/workspace/learner-dashboard-page.tsx"), true);
  assert.equal(isPageComposition("apps/reference/calendar.tsx"), true);
  assert.equal(isPageComposition("apps/reference/calendar.stories.tsx"), false);
});
