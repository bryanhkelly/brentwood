/// <reference types="vite/client" />
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { layerOf } from "../../scripts/catalog-classification.mjs";
import { canonicalName } from "../../scripts/component-names.mjs";
import { COMPONENT_USAGE, FAMILY_GUIDANCE_ONLY } from "../../scripts/component-usage.mjs";
import {
  PageFrame,
  PageHeader,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHead,
  Typography,
} from "../index";
import * as api from "../index";

const modules = import.meta.glob(["../components/**/*.tsx", "!../components/**/*.stories.tsx"], {
  eager: true,
}) as Record<string, Record<string, unknown>>;
const publicNames = new Set(Object.keys(api));
// The same public core components the catalog lists, so a missing entry is visible here too.
const coreComponents = Object.entries(modules)
  .flatMap(([path, exports]) => {
    const modulePath = path.replace("../components/", "").replace(/\.tsx$/, "");
    return Object.keys(exports).filter(
      (name) =>
        publicNames.has(name) &&
        /^[A-Z]/.test(name) &&
        canonicalName(name) === name &&
        layerOf(modulePath, name) === "core",
    );
  })
  .sort((a, b) => a.localeCompare(b, "en"));
const otherComponents = Object.keys(COMPONENT_USAGE)
  .filter((name) => !coreComponents.includes(name))
  .sort((a, b) => a.localeCompare(b, "en"));

function UsageTable({ caption, names }: { caption: string; names: readonly string[] }) {
  return (
    <Table className="mt-8" aria-label={caption} scrollLabel={caption}>
      <TableCaption>
        {caption} ({names.length})
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Component</TableHead>
          <TableHead>Use for</TableHead>
          <TableHead>Not for</TableHead>
          <TableHead>Use instead</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {names.map((name) => {
          const usage = COMPONENT_USAGE[name];
          return (
            <TableRow key={name}>
              <TableRowHead>{name}</TableRowHead>
              <TableCell>{usage?.use ?? "Missing usage guidance"}</TableCell>
              <TableCell>{usage?.avoid}</TableCell>
              <TableCell>
                <ul className="m-0 list-none p-0">
                  {usage?.instead.map(([component, when]) => (
                    <li key={component}>
                      <strong>{component}</strong> when {when}
                    </li>
                  ))}
                </ul>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function UsageGuide() {
  return (
    <PageFrame width="wide" aria-labelledby="usage-title">
      <PageHeader
        titleId="usage-title"
        title="Usage guidance"
        subtitle="What each component is for, what it is not for, and what to use instead. Authored in scripts/component-usage.mjs and published in catalog.json."
      />
      <UsageTable caption="Core components" names={coreComponents} />
      {otherComponents.length > 0 && (
        <UsageTable caption="Pattern, domain and analytics components" names={otherComponents} />
      )}
      <Typography as="p" tone="muted" className="mt-8">
        {FAMILY_GUIDANCE_ONLY.size} pattern, domain and analytics components still have family-level guidance only; see
        the component catalog.
      </Typography>
    </PageFrame>
  );
}

const meta = { title: "00 Start here/Usage guidance", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const Overview: StoryObj<typeof meta> = {
  render: () => <UsageGuide />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const core = within(canvas.getByRole("table", { name: "Core components" }));
    await expect(coreComponents.length).toBeGreaterThan(50);
    for (const name of coreComponents) await expect(core.getByRole("rowheader", { name })).toBeVisible();
    await expect(core.queryByText("Missing usage guidance")).not.toBeInTheDocument();
    const switchRow = core.getByRole("rowheader", { name: "Switch" }).closest("tr")!;
    await expect(within(switchRow).getByText("A binary setting that takes effect immediately.")).toBeVisible();
    await expect(within(switchRow).getByText("Checkbox")).toBeVisible();
  },
};
