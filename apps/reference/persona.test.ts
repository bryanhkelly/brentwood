import assert from "node:assert/strict";
import test from "node:test";
import { homeFor, personas, readPersona, routePersona } from "./persona.ts";
import { resolveRoute } from "./routes.ts";

test("each persona has a home and shared routes do not force a learner switch", () => {
  for (const persona of personas) assert.equal(routePersona(resolveRoute(homeFor(persona))), persona);
  for (const path of ["/messages", "/calendar", "/notifications", "/missing"]) {
    assert.equal(routePersona(resolveRoute(path)), undefined);
  }
  assert.equal(readPersona("invalid"), "dashboard");
});
