import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ActivityIcon, ActivityLabel, BrentwoodProvider, Grid, Inline, Stack, Surface, Typography } from "../../index";
import { activityTypes } from "./activity";

const meta = { title: "01 Foundations/Activity types", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Every activity has one icon and one name, wherever it appears. */
export const Vocabulary: Story = {
  render: () => (
    <Stack gap="section">
      <Typography as="h1" variant="page">
        Activity types
      </Typography>
      <Grid columns={4} gap="compact" role="list" aria-label="Activity types">
        {activityTypes.map((type) => (
          <Surface key={type} tone="panel" padding="standard" role="listitem">
            <ActivityLabel type={type} size="emphasis" />
          </Surface>
        ))}
      </Grid>
    </Stack>
  ),
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    await expect(items).toHaveLength(activityTypes.length);
    const icons = items.map((item) => item.querySelector("svg")!);
    const distinct = (values: readonly (string | null | undefined)[]) => new Set(values).size;
    await expect(distinct(icons.map((icon) => icon.innerHTML))).toBe(activityTypes.length);
    await expect(distinct(items.map((item) => item.textContent))).toBe(activityTypes.length);
    for (const icon of icons) await expect(icon).toHaveAttribute("aria-hidden", "true");
  },
};

/** Icons sit beside caller text; names follow the provider's language. */
export const Localized: Story = {
  render: () => (
    <BrentwoodProvider locale="es" strings={{ activity: { workshop: "Taller" } }}>
      <Stack>
        <ActivityLabel type="workshop" />
        <ActivityLabel type="conference" />
        <Inline>
          <ActivityIcon type="workshop" size="compact" />
          <Typography variant="caption">Taller de IA</Typography>
        </Inline>
      </Stack>
    </BrentwoodProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Taller", { exact: true })).toBeVisible();
    await expect(canvas.getByText("Conference", { exact: true })).toBeVisible();
  },
};
