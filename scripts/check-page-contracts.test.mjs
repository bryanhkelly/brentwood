import assert from "node:assert/strict";
import test from "node:test";
import { inspectExports, inspectedNames, pageContractFailures } from "./check-page-contracts.mjs";

const page = { id: "personal.calendar", productionExport: "PersonalCalendarPage", surface: { kind: "page" } };
const section = {
  id: "intelligence.instructor-review",
  productionExport: "InstructorReviewPage",
  surface: { kind: "contextual", parentPageId: "intelligence.reports", frameHost: "ContextualReportPage" },
};
const ok = { exported: true, frameId: "ok" };
const missing = { exported: true, frameId: "missing" };

test("requires every page export to accept an optional string frameId", () => {
  const failures = (frameId) =>
    pageContractFailures({
      pages: [page],
      inspections: new Map([["PersonalCalendarPage", { exported: true, frameId }]]),
    });
  assert.deepEqual(failures("ok"), []);
  assert.match(failures("missing")[0], /PersonalCalendarPage does not accept frameId/);
  assert.match(failures("required")[0], /must be optional/);
  assert.match(failures("not-string")[0], /does not accept a string/);
  assert.match(pageContractFailures({ pages: [page], inspections: new Map() })[0], /not exported/);
  assert.deepEqual(pageContractFailures({ pages: [{ id: "x" }], inspections: new Map() }), []);
});

test("lets a contextual section rely on a public frame host that accepts frameId", () => {
  const inspections = new Map([
    ["InstructorReviewPage", missing],
    ["ContextualReportPage", ok],
  ]);
  assert.deepEqual(pageContractFailures({ pages: [section], inspections }), []);
  assert.match(
    pageContractFailures({
      pages: [section],
      inspections: new Map([...inspections, ["ContextualReportPage", missing]]),
    })[0],
    /frame host ContextualReportPage does not accept frameId/,
  );
  assert.match(
    pageContractFailures({
      pages: [{ ...section, surface: { kind: "page", frameHost: "ContextualReportPage" } }],
      inspections,
    })[0],
    /only contextual sections/,
  );
  assert.match(
    pageContractFailures({ pages: [{ ...section, surface: { ...section.surface, frameHost: "" } }], inspections })[0],
    /must name a public host/,
  );
  assert.deepEqual(inspectedNames([page, section, { id: "y" }]), [
    "PersonalCalendarPage",
    "InstructorReviewPage",
    "ContextualReportPage",
  ]);
});

test("reads frameId from component types with the TypeScript checker", () => {
  const entry = "/virtual/index.ts";
  const inspections = inspectExports({
    entry,
    names: ["Framed", "Union", "Bare", "Required", "Numeric", "Absent"],
    files: {
      [entry]: `
        type PageFrameOptions = { frameId?: string };
        export function Framed(props: PageFrameOptions & { title: string }) { return props.title; }
        export function Union(props: PageFrameOptions & ({ a: string } | { b: number })) { return props.frameId; }
        export function Bare(props: { title: string }) { return props.title; }
        export function Required(props: { frameId: string }) { return props.frameId; }
        export const Numeric = (props: { frameId?: number }) => props.frameId;
      `,
    },
  });
  assert.deepEqual(Object.fromEntries(inspections), {
    Framed: ok,
    Union: ok,
    Bare: missing,
    Required: { exported: true, frameId: "required" },
    Numeric: { exported: true, frameId: "not-string" },
    Absent: { exported: false },
  });
});
