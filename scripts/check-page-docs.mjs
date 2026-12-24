import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const json = (path) => JSON.parse(read(path));

export function validate(catalog, state, exists = () => true) {
  const errors = [];
  const ids = new Set();
  const sections = new Set();
  for (const page of catalog.pages) {
    if (ids.has(page.id)) errors.push("Duplicate page: " + page.id);
    ids.add(page.id);
    if (sections.has(page.section)) errors.push("Duplicate page section: " + page.section);
    sections.add(page.section);
    if (!page.section.startsWith("07 Product pages/")) errors.push("Invalid page section: " + page.id);
    if (!["page", "page-family", "contextual", "dedicated"].includes(page.surface?.kind))
      errors.push("Missing or invalid surface classification: " + page.id);
    if (
      page.surface?.kind === "contextual" &&
      (!page.surface.parentPageId ||
        page.surface.parentPageId === page.id ||
        !catalog.pages.some((parent) => parent.id === page.surface.parentPageId))
    )
      errors.push("Invalid contextual parent: " + page.id);
    if (!["generated", "assisted", "engineered"].includes(page.generation))
      errors.push("Invalid generation: " + page.id);
    if (catalog.sources?.becomunaPageCompositions || page.sourceAdoption !== undefined) {
      const evidence = page.sourceAdoption;
      if (
        !/^[a-f0-9]{40}$/.test(catalog.sources?.becomunaPageCompositions ?? "") ||
        !evidence ||
        !Array.isArray(evidence.becomunaPageFiles) ||
        !["canonical-export-match", "no-exact-export-match"].includes(evidence.status) ||
        (evidence.status === "canonical-export-match") !== evidence.becomunaPageFiles.length > 0 ||
        new Set(evidence.becomunaPageFiles).size !== evidence.becomunaPageFiles.length ||
        evidence.becomunaPageFiles.some((file) => typeof file !== "string" || !/^[a-z0-9][a-z0-9-]*\.tsx$/.test(file))
      )
        errors.push("Invalid source adoption evidence: " + page.id);
      if (evidence?.status === "no-exact-export-match") {
        const semantic = evidence.semanticDisposition;
        if (
          !semantic ||
          !["consolidated", "contextual", "partial", "unresolved"].includes(semantic.kind) ||
          typeof semantic.reason !== "string" ||
          !semantic.reason.trim() ||
          !Array.isArray(semantic.relatedPageFiles) ||
          (semantic.kind === "unresolved"
            ? semantic.relatedPageFiles.length !== 0
            : semantic.relatedPageFiles.length === 0) ||
          new Set(semantic.relatedPageFiles).size !== semantic.relatedPageFiles.length ||
          semantic.relatedPageFiles.some((file) => typeof file !== "string" || !/^[a-z0-9][a-z0-9-]*\.tsx$/.test(file))
        )
          errors.push("Missing or invalid semantic source disposition: " + page.id);
      }
    }
    if (page.status === "implementation-candidate") {
      if (!page.productionExport || !page.productionSource || !exists(page.productionSource))
        errors.push("Missing production page contract: " + page.id);
      if (!page.referenceStories?.length) errors.push("Missing production page stories: " + page.id);
    }
    for (const story of page.referenceStories ?? []) {
      if (!exists(story)) errors.push("Missing reference story: " + story);
    }
  }
  const legacy = new Map(catalog.legacyRoutes.map((row) => [row.path, row]));
  if (legacy.size !== catalog.legacyRoutes.length) errors.push("Duplicate legacy route");
  for (const row of catalog.legacyRoutes) {
    if (!row.disposition) errors.push("Missing legacy disposition: " + row.path);
    if (row.disposition === "reference-journey-implemented" && (!row.journey || !row.evidence || !exists(row.evidence)))
      errors.push("Journey disposition needs a journey and existing evidence: " + row.path);
    for (const id of row.pageIds) {
      const page = catalog.pages.find((item) => item.id === id);
      if (!page || !page.legacySources.includes(row.path))
        errors.push("Invalid legacy mapping: " + row.path + " " + id);
    }
  }
  for (const page of catalog.pages) {
    for (const path of page.legacySources) {
      if (!legacy.get(path)?.pageIds.includes(page.id)) errors.push("Missing legacy crosswalk: " + path);
    }
  }
  const routeKeys = new Set();
  for (const route of catalog.routes) {
    const key = [route.source, route.path, route.component, route.variant ?? ""].join("|");
    if (routeKeys.has(key)) errors.push("Duplicate application route: " + key);
    routeKeys.add(key);
    if (route.pageId) {
      const page = catalog.pages.find((item) => item.id === route.pageId);
      if (
        !page?.routes.some((item) => [item.source, item.path, item.component, item.variant ?? ""].join("|") === key)
      ) {
        errors.push("Missing application mapping: " + key);
      }
    } else if (!route.disposition || route.disposition === "unmapped-review") {
      errors.push("Unassigned application route: " + key);
    }
  }
  for (const page of catalog.pages) {
    for (const route of page.routes) {
      const match = catalog.routes.find(
        (item) =>
          item.pageId === page.id &&
          item.source === route.source &&
          item.path === route.path &&
          item.component === route.component &&
          item.variant === route.variant,
      );
      if (!match) errors.push("Invalid reverse application mapping: " + page.id + " " + route.path);
    }
  }
  const work = new Map(state.work.map((item) => [item.id, item]));
  if (work.size !== state.work.length) errors.push("Duplicate active work ID");
  function visit(id, stack) {
    if (stack.has(id)) {
      errors.push("Work dependency cycle: " + id);
      return;
    }
    const item = work.get(id);
    if (!item) {
      errors.push("Unknown work dependency: " + id);
      return;
    }
    const next = new Set([...stack, id]);
    for (const dependency of item.dependsOn) visit(dependency, next);
  }
  const intakePaths = new Set();
  for (const item of state.work) {
    if (!["queued", "in-progress", "blocked"].includes(item.status)) errors.push("Invalid active status: " + item.id);
    if (item.status === "in-progress" && !item.owner) errors.push("Missing owner: " + item.id);
    if (item.status === "blocked" && !item.reason) errors.push("Missing blocker: " + item.id);
    if (!exists("docs/development/" + item.spec)) errors.push("Missing work specification: " + item.spec);
    if (state.initiative === "v1-design-system-consolidation" || item.intake !== undefined) {
      if (typeof item.intake !== "string" || !/^intake\/[a-z0-9]+(?:-[a-z0-9]+)*\/README\.md$/.test(item.intake)) {
        errors.push("Invalid or missing intake entry: " + item.id);
      } else {
        if (intakePaths.has(item.intake)) errors.push("Duplicate intake entry: " + item.intake);
        intakePaths.add(item.intake);
        const entry = "docs/development/" + item.intake;
        const brief = entry.replace(/README\.md$/, "EXECUTION-BRIEF.md");
        if (!exists(entry)) errors.push("Missing intake entry: " + entry);
        if (!exists(brief)) errors.push("Missing intake brief: " + brief);
      }
    }
    visit(item.id, new Set());
  }
  return errors;
}

function markdown(path) {
  return readdirSync(join(root, path), { withFileTypes: true }).flatMap((entry) => {
    const child = join(path, entry.name);
    return entry.isDirectory() ? markdown(child) : child.endsWith(".md") ? [child] : [];
  });
}

function main() {
  const catalog = json("docs/product/page-catalog.json");
  const state = json("docs/development/STATE.json");
  const mode = process.argv[2] ?? "check";
  if (mode === "status") {
    console.log(JSON.stringify(state, null, 2));
    return;
  }
  if (mode === "log") {
    for (const path of markdown("docs/development/log").sort().reverse()) {
      console.log(process.argv.includes("--full") ? read(path) : path);
    }
    return;
  }
  if (mode === "inventory") {
    console.log(
      JSON.stringify(
        { sources: catalog.sources, pages: catalog.pages, routes: catalog.routes, legacyRoutes: catalog.legacyRoutes },
        null,
        2,
      ),
    );
    return;
  }
  const errors = validate(catalog, state, (path) => existsSync(join(root, path)));
  const files = [
    "AGENTS.md",
    "README.md",
    "docs/README.md",
    ...markdown("docs/product"),
    ...markdown("docs/engineering"),
    ...markdown("docs/development"),
  ];
  for (const file of files) {
    for (const match of read(file).matchAll(/\]\(([^)\s]+)\)/g)) {
      const link = match[1];
      if (/^(?:[a-z]+:|#)/i.test(link)) continue;
      const target = link.split("#")[0];
      if (target && !existsSync(resolve(root, dirname(file), target)))
        errors.push("Broken link: " + file + " -> " + link);
    }
  }
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
    return;
  }
  console.log("Documentation and page catalog structure passed. Source coverage and product acceptance are separate.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
