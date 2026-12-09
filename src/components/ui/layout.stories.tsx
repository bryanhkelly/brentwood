import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Button, Field, Grid, Inline, Input, Select, SettingsList, Stack, Surface } from "../../index";

const meta = { title: "01 Foundations/Layout and controls", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const SpacingAndSurfaces: Story = {
  render: () => (
    <Stack gap="section">
      <Stack gap="compact" data-testid="compact-stack">
        <p>Related content</p>
        <p>Compact spacing</p>
      </Stack>
      <Grid columns={4} data-testid="responsive-grid">
        <Surface tone="panel" padding="standard">
          Panel
        </Surface>
        <Surface tone="subtle" padding="standard">
          Subtle
        </Surface>
        <Surface padding="standard" data-testid="plain-surface">
          Plain
        </Surface>
        <Surface tone="panel" padding="standard">
          A long label that must wrap instead of widening the grid
        </Surface>
      </Grid>
      <div style={{ maxWidth: "25rem" }}>
        <Grid columns={4} data-testid="narrow-grid">
          <Surface>A</Surface>
          <Surface>B</Surface>
          <Surface>C</Surface>
          <Surface>D</Surface>
        </Grid>
      </div>
      <Inline data-testid="inline">
        <Button>Save changes</Button>
        <Button variant="outline">Cancel</Button>
      </Inline>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const view = canvasElement.ownerDocument.defaultView!;
    const rootRem = parseFloat(view.getComputedStyle(canvasElement.ownerDocument.documentElement).fontSize);
    await expect(parseFloat(view.getComputedStyle(canvas.getByTestId("compact-stack")).rowGap)).toBeCloseTo(
      rootRem / 2,
    );
    await expect(view.getComputedStyle(canvas.getByTestId("inline")).flexWrap).toBe("wrap");
    await expect(view.getComputedStyle(canvas.getByTestId("plain-surface")).borderTopWidth).toBe("0px");
    const grid = canvas.getByTestId("responsive-grid");
    const width = grid.clientWidth;
    const gap = parseFloat(view.getComputedStyle(grid).columnGap);
    const expectedColumns = Math.min(4, Math.max(1, Math.floor((width + gap) / (rootRem * 16 + gap))));
    await expect(view.getComputedStyle(grid).gridTemplateColumns.split(" ").length).toBe(expectedColumns);
    await expect(view.getComputedStyle(canvas.getByTestId("narrow-grid")).gridTemplateColumns.split(" ").length).toBe(
      1,
    );
  },
};

export const ControlGeometry: Story = {
  render: () => (
    <Stack className="max-w-lg">
      <Field label="Name">
        <Input />
      </Field>
      <Field label="Role">
        <Select>
          <option>Member</option>
        </Select>
      </Field>
      <Inline>
        <Button>Continue</Button>
        <Button size="sm" variant="outline">
          Compact
        </Button>
        <Button size="lg">Comfortable</Button>
      </Inline>
      <Inline>
        <Button loading aria-busy={false}>
          Pending
        </Button>
        <Button disabled>Unavailable</Button>
      </Inline>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const view = canvasElement.ownerDocument.defaultView!;
    const rootRem = parseFloat(view.getComputedStyle(canvasElement.ownerDocument.documentElement).fontSize);
    const compact = canvasElement.ownerDocument.documentElement.dataset.density === "compact";
    for (const el of [
      canvas.getByRole("textbox", { name: "Name" }),
      canvas.getByRole("combobox", { name: "Role" }),
      canvas.getByRole("button", { name: "Continue" }),
    ]) {
      await expect(parseFloat(view.getComputedStyle(el).minHeight)).toBeCloseTo(rootRem * (compact ? 2.25 : 2.5));
    }
    await expect(
      parseFloat(view.getComputedStyle(canvas.getByRole("button", { name: "Compact" })).minHeight),
    ).toBeCloseTo(rootRem * 2.25);
    await expect(
      parseFloat(view.getComputedStyle(canvas.getByRole("button", { name: "Comfortable" })).minHeight),
    ).toBeCloseTo(rootRem * (compact ? 2.5 : 2.75));
    await expect(canvas.getByRole("button", { name: "Pending" })).toHaveAttribute("aria-busy", "true");
  },
};

/** Verify the actual grid CSS across independent container widths, not just viewport breakpoints. */
export const ContainerWidths: Story = {
  render: () => (
    <div className="overflow-x-auto">
      <Grid columns={4} data-testid="grid-matrix">
        <Surface>A</Surface>
        <Surface>B</Surface>
        <Surface>C</Surface>
        <Surface>D</Surface>
      </Grid>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const grid = within(canvasElement).getByTestId("grid-matrix");
    const view = canvasElement.ownerDocument.defaultView!;
    const rem = parseFloat(view.getComputedStyle(canvasElement.ownerDocument.documentElement).fontSize);
    const compact = canvasElement.ownerDocument.documentElement.dataset.density === "compact";
    const originalWidth = grid.style.width,
      originalGap = grid.dataset.gap,
      originalColumns = grid.dataset.columns;
    try {
      for (const width of [240, 320, 390, 500, 528, 640, 768, 1024, 1280, 1440]) {
        for (const columns of [1, 2, 3, 4]) {
          for (const [gap, multiple] of [
            ["none", 0],
            ["compact", 0.5],
            ["standard", compact ? 0.75 : 1],
            ["relaxed", compact ? 1 : 1.5],
            ["section", compact ? 1.5 : 2],
          ] as const) {
            grid.style.width = width + "px";
            grid.dataset.columns = String(columns);
            grid.dataset.gap = gap;
            const expected = Math.min(
              columns,
              Math.max(1, Math.floor((width + rem * multiple) / (rem * 16 + rem * multiple))),
            );
            await expect(view.getComputedStyle(grid).gridTemplateColumns.split(" ").length).toBe(expected);
            await expect(grid.scrollWidth).toBeLessThanOrEqual(width);
          }
        }
      }
    } finally {
      grid.style.width = originalWidth;
      grid.dataset.gap = originalGap!;
      grid.dataset.columns = originalColumns!;
    }
  },
};

export const NestedSpacingOwnership: Story = {
  render: () => (
    <Stack gap="section">
      <div data-density="compact">
        <Stack data-testid="compact-scope" gap="standard">
          <Surface data-testid="compact-padding" padding="standard">
            Compact surface
          </Surface>
          <div data-density="standard">
            <Stack data-testid="restored-scope" gap="standard">
              <Surface data-testid="restored-padding" padding="standard">
                Restored surface
              </Surface>
              <SettingsList>
                <div>First setting</div>
                <div data-testid="settings-row">Second setting</div>
                <div>Last setting</div>
              </SettingsList>
            </Stack>
          </div>
        </Stack>
      </div>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const view = canvasElement.ownerDocument.defaultView!;
    const style = (id: string) => view.getComputedStyle(canvas.getByTestId(id));
    await expect(style("compact-scope").gap).toBe(style("compact-padding").paddingTop);
    await expect(style("restored-scope").gap).toBe(style("restored-padding").paddingTop);
    await expect(parseFloat(style("restored-scope").gap)).toBeGreaterThan(parseFloat(style("compact-scope").gap));
    await expect(style("settings-row").paddingTop).toBe(style("restored-scope").gap);
  },
};
