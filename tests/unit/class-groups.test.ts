import { globSync, readFileSync } from "node:fs";
import { twMerge } from "tailwind-merge";
import { describe, expect, it } from "vitest";
import { cn } from "../../src/lib/utils";

/** Drops variants, so `md:hover:p-4` is compared as `p-4`. Variants are handled by the merge engine, not the groups. */
function utility(token: string) {
  let depth = 0;
  let start = 0;
  [...token].forEach((character, index) => {
    if ("[(".includes(character)) depth++;
    if ("])".includes(character)) depth--;
    if (character === ":" && depth === 0) start = index + 1;
  });
  return token.slice(start);
}

/** Words that name a real utility but appear in the source only as a record id, a CSS property or a word in a comment. */
const notClasses = new Set(["block-1", "container", "grow", "ordinal", "transform"]);

function sourceUtilities() {
  const found = new Set<string>();
  // Stories and reference screens are included: they render through the same `cn`.
  for (const file of globSync("{src,apps/reference}/**/*.{ts,tsx}")) {
    if (file.includes("node_modules")) continue;
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/["'`\s]((?:-|!|@|\[)?[a-z][^\s"'`]*)(?=["'`\s])/g))
      found.add(utility(match[1]!));
  }
  return [...found].filter((token) => token && !notClasses.has(token) && !/[;{}<>]/.test(token));
}

const representative = [
  "text-[13px] text-[var(--ink)] text-(length:--size) text-lg/6 text-red-500 text-nowrap text-center",
  "bg-[url(a.png)] bg-center bg-cover bg-no-repeat bg-red-500/50 bg-[length:2px] bg-(image:--art) bg-none bg-radial",
  "border-x border-t-4 border-x-red-500 border-bs border-be-2 border-red-500 border-dotted border-none divide-dashed",
  "rounded-[3px] p-px px-[3px] pr-2 pl-1 pe-4 mx-2 mr-1 ml-auto me-0 -mt-2",
  "inset-x-0 inset-y-auto start-1 right-1/2 -left-2 top-full gap-x-px w-screen max-w-screen-lg size-fit h-lh min-h-screen",
  "row-span-2 col-span-full shrink-0 basis-xs flex-none flex-1 order-first",
  "overflow-clip overflow-x-hidden line-clamp-3 leading-6 leading-snug tracking-tight font-bold font-[450] tabular-nums",
  "shadow-none shadow-red-500 shadow-[0_1px_2px_black] ring-red-500 ring-2 outline-dashed outline-0 outline-red-500",
  "translate-x-1 rotate-45 scale-x-50 opacity-5 z-auto transition-all animate-bounce cursor-grab",
  "from-10% from-red-500 via-50% via-red-500 to-90% to-red-500 fill-none stroke-1 stroke-red-500 touch-manipulation",
].flatMap((list) => list.split(" "));

/** Pairs the published configuration merges differently from the full default. */
function differences(tokens: readonly string[]) {
  const failures: string[] = [];
  for (const first of tokens)
    for (const second of tokens) {
      const list = first + " " + second;
      if (cn(list) !== twMerge(list)) failures.push(`${list} -> ${cn(list)} (expected ${twMerge(list)})`);
    }
  return failures;
}

/** Conflicts are decided pair by pair, so equal results for every pair mean equal results for every list. */
describe("published class groups", () => {
  // A token no group recognizes is never merged by the full default, even with itself.
  const used = sourceUtilities().filter((token) => twMerge(token + " " + token) === token);

  it("covers the utilities in the source", () => {
    expect(used.length).toBeGreaterThan(500);
    expect(used).toEqual(expect.arrayContaining(["p-4", "min-w-0", "text-muted-foreground", "@container"]));
    expect(differences([...new Set([...used, ...representative])]).slice(0, 20)).toEqual([]);
  }, 60_000);

  it("keeps variants, importance and unknown classes as the full default does", () => {
    for (const list of [
      "p-2 md:p-4 md:px-2 hover:md:p-1 md:hover:p-3",
      "!p-2 p-4 p-1! hover:!p-2",
      "action-row p-2 page-stack p-4",
      "*:p-2 before:*:p-2 *:before:p-2 [&>svg]:size-4 [&>svg]:size-5",
      "text-sm leading-5 text-sm/6 leading-4 @container/page @container",
      "[--gap:1px] [--gap:2px] [mask-type:luminance]",
    ])
      expect(cn(list)).toBe(twMerge(list));
  });
});
