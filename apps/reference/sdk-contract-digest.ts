import ts from "typescript";
import { createHash } from "node:crypto";

/** Conservative wire fingerprint, including transitive local OpenAPI references. */
export function operationContractDigest(document: Record<string, unknown>, route: string, method: string): string {
  function record(value: unknown): Record<string, unknown> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new Error("Invalid OpenAPI object");
    }
    return value as Record<string, unknown>;
  }
  function pointer(ref: string): unknown {
    if (!ref.startsWith("#/")) throw new Error("Unsupported external OpenAPI reference: " + ref);
    return ref
      .slice(2)
      .split("/")
      .map((segment) => decodeURIComponent(segment).replaceAll("~1", "/").replaceAll("~0", "~"))
      .reduce<unknown>((value, segment) => {
        const object = record(value);
        if (!Object.hasOwn(object, segment)) throw new Error("Unresolved OpenAPI reference: " + ref);
        return object[segment];
      }, document);
  }
  function canonical(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(canonical);
    if (value === null || typeof value !== "object") return value;
    return Object.fromEntries(
      Object.entries(record(value))
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([key, child]) => [key, canonical(child)]),
    );
  }
  const path = record(record(document.paths)[route]);
  const operation = record(path[method.toLowerCase()]);
  const security = operation.security ?? document.security ?? [];
  const wire = {
    pathParameters: path.parameters ?? [],
    parameters: operation.parameters ?? [],
    requestBody: operation.requestBody ?? null,
    responses: operation.responses,
    security,
  };
  const definitions: Record<string, unknown> = {};
  const visited = new Set<string>();
  function collect(value: unknown): void {
    if (Array.isArray(value)) {
      for (const entry of value) collect(entry);
    } else if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(record(value))) {
        if (key === "$ref" && typeof child === "string" && !visited.has(child)) {
          visited.add(child);
          const target = pointer(child);
          definitions[child] = target;
          collect(target);
        } else if (key !== "$ref") collect(child);
      }
    }
  }
  collect(wire);
  if (!Array.isArray(security)) throw new Error("Invalid OpenAPI security");
  for (const requirement of security) {
    for (const name of Object.keys(record(requirement))) {
      const ref = "#/components/securitySchemes/" + name.replaceAll("~", "~0").replaceAll("/", "~1");
      if (visited.has(ref)) continue;
      visited.add(ref);
      definitions[ref] = pointer(ref);
      collect(definitions[ref]);
    }
  }
  return createHash("sha256")
    .update(JSON.stringify(canonical({ wire, definitions })))
    .digest("hex");
}

/** Separate reference adapters from static production SDK usage. No network or execution of the inspected checkout. */
export function productionCalls(source: string): Set<string> {
  const calls = new Set<string>();
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const receiver = node.expression.expression;
      const name = ts.isIdentifier(receiver)
        ? receiver.text
        : ts.isPropertyAccessExpression(receiver)
          ? receiver.name.text
          : "";
      const method = node.expression.name.text;
      const route = node.arguments[0];
      if (
        name === "client" &&
        /^(GET|POST|PUT|PATCH|DELETE)$/.test(method) &&
        route &&
        ts.isStringLiteralLike(route) &&
        route.text.startsWith("/api/v1/")
      )
        calls.add(method + " " + route.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile("consumer.tsx", source, ts.ScriptTarget.Latest));
  return calls;
}
