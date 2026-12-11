import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { checkFormPractices } from "../scripts/form-practice-boundaries.mjs";

function inspect(code, file = "apps/reference/fixture.tsx") {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const violations = [];
  checkFormPractices(source, file, (...args) => violations.push(args));
  return violations;
}

test("commands that check their fields, and state-based availability, remain allowed", () => {
  assert.deepEqual(
    inspect(
      `<>
        <Button onClick={() => check.check() && save()}>Save</Button>
        <Button disabled={!dirty}>Save</Button>
        <Button disabled={actor !== "revoker" || drafts.storageFailed}>Revoke</Button>
        <Button disabled={!!draft.story?.trim()}>Apply site story</Button>
        <Button disabled={!qualificationReady(saved)}>Record readiness</Button>
        <CheckboxField label="Quiet hours" checked={on} />
        <label className="size-10"><Checkbox aria-label="Select row" /></label>
      </>`,
    ),
    [],
  );
});

test("commands disabled for missing or invalid input are rejected", () => {
  assert.equal(
    inspect(
      `<>
        <Button disabled={!reason.trim()}>Return</Button>
        <Button disabled={!valid}>Publish</Button>
        <Button disabled={step === 0 ? !messageReady : !ready}>Continue</Button>
      </>`,
    ).length,
    3,
  );
});

test("checkbox labels above the box or in raw labels are rejected", () => {
  assert.equal(
    inspect(
      `<>
        <Field label="Quiet hours"><Checkbox checked={on} /></Field>
        <label><Checkbox checked={on} />I agree</label>
      </>`,
    ).length,
    2,
  );
});

test("library checkbox groups own their row anatomy", () => {
  assert.deepEqual(
    inspect(
      `<label className="min-h-11"><Checkbox checked={on} />Monday</label>`,
      "src/components/workspace/scheduling-fields.tsx",
    ),
    [],
  );
});

test("message composers may keep Send unavailable until there is text", () => {
  assert.deepEqual(
    inspect(`<Button type="submit" disabled={!draft.trim()}>Send</Button>`, "apps/reference/virtual-meeting.tsx"),
    [],
  );
});
