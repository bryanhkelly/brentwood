import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { checkQuestionnaireDelegates, checkQuestionnairePractices } from "../scripts/questionnaire-boundaries.mjs";

function violations(code, file = "src/components/workspace/example.tsx") {
  const found = [];
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  checkQuestionnairePractices(source, file, (...violation) => found.push(violation));
  return found;
}

test("canonical question response ownership accepts the shared renderer", () => {
  assert.deepEqual(violations("export function QuestionResponseField() { return <SelectionCard />; }"), []);
  assert.deepEqual(violations("export function Questionnaire() { return <QuestionResponseField />; }"), []);
});

test("retired assessment-only contracts are rejected", () => {
  for (const name of ["AssessmentOption", "AssessmentQuestion", "AssessmentResponse", "AssessmentResponseField"]) {
    assert.equal(violations(`import type { ${name} } from "./legacy";`).length, 1, name);
  }
});

test("alternative response renderers and participation engines are rejected", () => {
  for (const name of ["SurveyResponseField", "ExaminationResponseField", "QuizParticipationEngine"]) {
    assert.equal(violations(`function ${name}() { return null; }`).length, 1, name);
  }
});

test("migrated consumers must retain canonical delegation", () => {
  const found = [];
  const add = (...violation) => found.push(violation);
  checkQuestionnaireDelegates(
    "apps/reference/assessment-workflow.tsx",
    "<Questionnaire /><QuestionnaireAuthoring />",
    add,
  );
  assert.deepEqual(found, []);
  checkQuestionnaireDelegates("apps/reference/assessment-workflow.tsx", "<Textarea />", add);
  assert.equal(found.length, 2);
  checkQuestionnaireDelegates(
    "src/components/workspace/instructional-knowledge-check.tsx",
    "<Questionnaire /><InstructionalMedia />",
    add,
  );
  assert.equal(found.length, 2);
});

test("the extracted learner Class retains canonical questionnaire delegation", () => {
  const found = [];
  const add = (...violation) => found.push(violation);
  const file = "apps/reference/learner-class-experience.tsx";
  checkQuestionnaireDelegates(file, "<Questionnaire />", add);
  assert.deepEqual(found, []);
  checkQuestionnaireDelegates(file, "<Textarea />", add);
  assert.equal(found.length, 1);
});
