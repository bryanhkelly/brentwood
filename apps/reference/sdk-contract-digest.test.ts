import assert from "node:assert/strict";
import test from "node:test";
import { operationContractDigest, productionCalls } from "./sdk-contract-digest.ts";

const fixture = () => ({
  paths: {
    "/items": {
      get: {
        responses: {
          "200": { content: { "application/json": { schema: { $ref: "#/components/schemas/Item" } } } },
        },
      },
    },
  },
  components: {
    schemas: {
      Item: {
        type: "object",
        properties: { name: { type: "string" }, child: { $ref: "#/components/schemas/Item" } },
      },
      Unused: { type: "number" },
    },
  },
});
const digest = (document: Record<string, unknown>) => operationContractDigest(document, "/items", "GET");

test("wire fingerprint detects transitive schema drift and handles recursion", () => {
  const original = fixture();
  const changed = fixture();
  changed.components.schemas.Item.properties.name.type = "number";
  assert.notEqual(digest(original), digest(changed));
  changed.components.schemas.Item.properties.name.type = "string";
  changed.components.schemas.Unused.type = "string";
  assert.equal(digest(original), digest(changed));
});

test("wire fingerprint ignores key order and rejects unresolved references", () => {
  const original = fixture();
  assert.equal(digest(original), digest({ components: original.components, paths: original.paths }));
  const broken = fixture();
  broken.components.schemas.Item.properties.child.$ref = "#/components/schemas/Missing";
  assert.throws(() => digest(broken), /Unresolved OpenAPI reference/);
});

test("wire fingerprint detects request body and security changes", () => {
  const original = fixture();
  const changed = {
    ...original,
    paths: {
      "/items": {
        get: { ...original.paths["/items"].get, requestBody: { required: true } },
      },
    },
  };
  assert.notEqual(digest(original), digest(changed));
  const secured = {
    ...original,
    security: [{ bearer: [] }],
    components: {
      ...original.components,
      securitySchemes: { bearer: { type: "http", scheme: "bearer" } },
    },
  };
  assert.notEqual(digest(original), digest(secured));
});

test("production bindings require executable method and literal SDK route", () => {
  const source = [
    "// client.GET('/api/v1/comment')",
    "type T = paths['/api/v1/type-only'];",
    "client.POST('/api/v1/sites', {body});",
    "await scoped.client.GET('/api/v1/sites', {});",
    "other.GET('/api/v1/other');",
    "client.GET(dynamicPath);",
  ].join("\n");
  assert.deepEqual([...productionCalls(source)].sort(), ["GET /api/v1/sites", "POST /api/v1/sites"]);
});
