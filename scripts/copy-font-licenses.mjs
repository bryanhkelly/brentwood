import { mkdirSync, readdirSync, copyFileSync } from "node:fs";
import { join } from "node:path";
const output = "dist/licenses";
mkdirSync(output, { recursive: true });
for (const name of [
  "@fontsource-variable/dm-sans",
  "@fontsource-variable/jetbrains-mono",
  "@fontsource/instrument-serif",
]) {
  const source = join("node_modules", name);
  const license = readdirSync(source).find((file) => /^(license|ofl)(\.|$)/i.test(file));
  if (!license) throw Error("Missing redistributed font license: " + name);
  copyFileSync(join(source, license), join(output, name.split("/").at(-1) + "-LICENSE.txt"));
}
