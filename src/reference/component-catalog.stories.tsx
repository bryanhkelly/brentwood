/// <reference types="vite/client" />
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { LAYERS, layerOf, stabilityOf } from "../../scripts/catalog-classification.mjs";
import { canonicalName, categoryOf, LEGACY_NAMES } from "../../scripts/component-names.mjs";
import {
  Link,
  PageFrame,
  PageHeader,
  StatusBadge,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHead,
} from "../index";
import * as api from "../index";

// Component modules keyed by path; the same classification the published catalog uses.
const modules = import.meta.glob(["../components/**/*.tsx", "!../components/**/*.stories.tsx"], {
  eager: true,
}) as Record<string, Record<string, unknown>>;
const publicNames = new Set(Object.keys(api));
const entries = Object.entries(modules)
  .flatMap(([path, exports]) => {
    const modulePath = path.replace("../components/", "").replace(/\.tsx$/, "");
    return Object.keys(exports)
      .filter((name) => publicNames.has(name) && /^[A-Z]/.test(name) && canonicalName(name) === name)
      .map((name) => ({
        name,
        modulePath,
        layer: layerOf(modulePath, name),
        category: categoryOf(modulePath, name),
        stability: stabilityOf(modulePath, name),
      }));
  })
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
const layerText = {
  core: "General-purpose components any screen can use",
  pattern: "Reusable compositions of core components",
  domain: "Becomuna education and operations specifics",
  analytics: "Intelligence workstream (coordinate before changing)",
};
const tone = { "foundation-candidate": "success", candidate: "info", experimental: "attention" } as const;

function Catalog() {
  return (
    <PageFrame width="wide" aria-labelledby="catalog-title">
      <PageHeader
        titleId="catalog-title"
        title="Component catalog"
        subtitle="Canonical components by layer and maturity. Legacy names are migration aliases, not separate components."
      />
      <Link href="./brentwood-health.html" variant="standalone" external>
        Build health and verification evidence
      </Link>
      <p>Legacy migration aliases: {Object.keys(LEGACY_NAMES).length}. Use the canonical names below.</p>
      {LAYERS.map((layer) => {
        const rows = entries.filter((entry) => entry.layer === layer);
        return (
          <Table key={layer} className="mt-8" aria-label={layer + " components"} scrollLabel={layer + " components"}>
            <TableCaption>
              {layer[0]!.toUpperCase() + layer.slice(1)} — {layerText[layer]} ({rows.length})
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Maturity</TableHead>
                <TableHead>Source</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.name}>
                  <TableRowHead>{row.name}</TableRowHead>
                  <TableCell>{row.category}</TableCell>
                  <TableCell>
                    <StatusBadge tone={tone[row.stability]}>{row.stability}</StatusBadge>
                  </TableCell>
                  <TableCell>
                    <Link
                      variant="standalone"
                      href={
                        "https://github.com/bryanhkelly/brentwood/blob/main/src/components/" + row.modulePath + ".tsx"
                      }
                      external
                    >
                      {row.modulePath}
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        );
      })}
    </PageFrame>
  );
}

const meta = { title: "00 Start here/Component catalog", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const Overview: StoryObj<typeof meta> = {
  render: () => <Catalog />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("table", { name: "core components" })).toBeVisible();
    await expect(canvas.getByRole("rowheader", { name: "MultiSelect", exact: true })).toBeVisible();
    await expect(canvas.queryByRole("rowheader", { name: "Multiselect", exact: true })).not.toBeInTheDocument();
    await expect(
      within(canvas.getByRole("table", { name: "core components" })).getByRole("rowheader", { name: "Popover" }),
    ).toBeVisible();
    await expect(
      within(canvas.getByRole("table", { name: "domain components" })).getByRole("rowheader", {
        name: "ClassAttendanceMatrix",
      }),
    ).toBeVisible();
  },
};
