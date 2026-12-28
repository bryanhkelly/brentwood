import path from "node:path";

/** The public contract follows actual TypeScript exports, not the module that owns their implementation.
 * A mixed module may expose its reusable controls in one entry and canonical pages in another.
 * Both value and type exports must have one and only one public owner.
 */
export const publicEntryNames = ["core", "patterns", "domain", "analytics", "pages"];

export function publicEntryOwners(program, checker) {
  const owners = new Map();
  for (const entry of publicEntryNames) {
    const source = program.getSourceFile(path.resolve("src/entries", entry + ".ts"));
    const symbol = source && checker.getSymbolAtLocation(source);
    if (!symbol) throw new Error("Cannot resolve public entry " + entry);
    for (const member of checker.getExportsOfModule(symbol)) {
      const previous = owners.get(member.name);
      if (previous) throw new Error(member.name + " is exported by both /" + previous + " and /" + entry);
      owners.set(member.name, entry);
    }
  }
  return owners;
}
