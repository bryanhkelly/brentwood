import assert from "node:assert/strict";
import test from "node:test";
import { migratePageImports, pageEntryMoves } from "../scripts/migrate-page-entry-imports.mjs";

const root = "@becomuna/brentwood";
const old = {
  exports: [
    { name: "LearnerClassPage", kind: "value", entryPoint: root + "/domain" },
    { name: "LearnerClassPageProps", kind: "type", entryPoint: root + "/domain" },
    { name: "ScorecardPage", kind: "value", entryPoint: root + "/analytics" },
    { name: "Button", kind: "value", entryPoint: root + "/core" },
  ],
};
const candidate = {
  exports: [
    ...old.exports.map((entry) => (entry.name === "Button" ? entry : { ...entry, entryPoint: root + "/pages" })),
    { name: "NewPage", kind: "value", entryPoint: root + "/pages" },
  ],
};
const moves = pageEntryMoves(old, candidate);

test("the exact ownership delta excludes unchanged and new exports", () => {
  assert.deepEqual([...moves.keys()], ["LearnerClassPage", "LearnerClassPageProps", "ScorecardPage"]);
});
test("mixed named imports preserve aliases, type-only bindings and unrelated code", () => {
  const input = `import { Button, LearnerClassPage as View, type LearnerClassPageProps } from '@becomuna/brentwood';
import type { LearnerClassPageProps as AnotherProps } from '@becomuna/brentwood/domain';
import { ScorecardPage } from "@becomuna/brentwood/analytics";
import { LearnerClassPage } from "elsewhere";
const message = "LearnerClassPage";
`;
  const result = migratePageImports("source.tsx", input, moves);
  assert.equal(result.edits, 3);
  assert.match(result.content, /import \{ Button \} from '@becomuna\/brentwood';/);
  assert.match(
    result.content,
    /import \{ LearnerClassPage as View, type LearnerClassPageProps \} from '@becomuna\/brentwood\/pages';/,
  );
  assert.match(
    result.content,
    /import type \{ LearnerClassPageProps as AnotherProps \} from '@becomuna\/brentwood\/pages';/,
  );
  assert.match(result.content, /import \{ ScorecardPage \} from "@becomuna\/brentwood\/pages";/);
  assert.match(result.content, /import \{ LearnerClassPage \} from "elsewhere";/);
  assert.match(result.content, /const message = "LearnerClassPage";/);
  assert.equal(migratePageImports("source.tsx", result.content, moves).edits, 0);
});
test("commented mixed imports require explicit review instead of discarding comments", () => {
  assert.throws(
    () =>
      migratePageImports(
        "source.tsx",
        `import { Button, /* context */ LearnerClassPage } from '@becomuna/brentwood';`,
        moves,
      ),
    /Review commented/,
  );
});
