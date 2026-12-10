import type { ComponentProps, ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Panel } from "./workspace-panel";
import { RailLayout } from "./rail-layout";
import { Typography } from "../ui/typography";

/**
 * Layout Lab: the shared two-column geometry used by records, guided setup, workspace
 * shells, registration, class pages, account settings and tab sidebars. Fixed-width frames stand in for the space a page
 * gives the layout, so the container behavior is visible at any viewport.
 */
const meta = {
  title: "06 Page archetypes/Layout Lab",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Frame({
  name,
  width,
  stacked,
  children,
}: {
  name: string;
  width: string;
  stacked?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={name}
      data-workspace-rail={stacked ? "stacked" : undefined}
      style={{ width, maxWidth: "none" }}
    >
      <Typography as="h2" variant="label">
        {name}
      </Typography>
      {children}
    </section>
  );
}

type EndRailProps = Extract<ComponentProps<typeof RailLayout>, { railLabel: string }>;
function Example({ label, ...props }: Omit<EndRailProps, "children" | "railLabel"> & { label: string }) {
  return (
    <RailLayout
      railLabel={label + " rail"}
      rail={<Panel title={label + " supporting context"}>Related facts and help.</Panel>}
      {...props}
    >
      <Panel title={label + " primary content"}>The task or record the page exists for.</Panel>
    </RailLayout>
  );
}

function NavigationExample({ label }: { label: string }) {
  return (
    <RailLayout
      placement="start"
      rail={
        <nav aria-label={label + " navigation"}>
          <Panel title={label + " sections"}>Profile, security and notifications.</Panel>
        </nav>
      }
    >
      <Panel title={label + " section content"}>The selected section.</Panel>
    </RailLayout>
  );
}

function Lab() {
  return (
    <div style={{ display: "grid", gap: "2rem", padding: "1rem" }}>
      <Frame name="Narrow container" width="40rem">
        <Example label="Narrow" stickyRail dividedRail />
      </Frame>
      <Frame name="Wide container" width="64rem">
        <Example label="Wide" stickyRail dividedRail />
      </Frame>
      <Frame name="Very wide container" width="90rem">
        <Example label="Very wide" />
      </Frame>
      <Frame name="Hidden rail" width="64rem">
        <Example label="Hidden" railHidden />
      </Frame>
      <Frame name="Stacked preference" width="90rem" stacked>
        <Example label="Stacked" stickyRail dividedRail />
      </Frame>
      <Frame name="Narrow navigation" width="40rem">
        <NavigationExample label="Narrow" />
      </Frame>
      <Frame name="Navigation column" width="56rem">
        <NavigationExample label="Medium" />
      </Frame>
      <Frame name="Wide navigation" width="90rem" stacked>
        <NavigationExample label="Wide" />
      </Frame>
    </div>
  );
}

export const VisualReview: Story = { render: () => <Lab /> };

export const RailGeometry: Story = {
  render: () => <Lab />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const parts = (name: string) => {
      const frame = canvas.getByRole("region", { name });
      const rail = frame.querySelector("aside")!;
      const main = rail.parentElement!.firstElementChild as HTMLElement;
      return { frame, rail, main, box: { main: main.getBoundingClientRect(), rail: rail.getBoundingClientRect() } };
    };
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

    // Narrow: the rail follows the primary content and drops beside-only treatments.
    const narrow = parts("Narrow container");
    await expect(narrow.rail).toHaveAccessibleName("Narrow rail");
    await expect(narrow.box.rail.top).toBeGreaterThanOrEqual(narrow.box.main.bottom);
    await expect(getComputedStyle(narrow.rail).position).toBe("static");
    await expect(getComputedStyle(narrow.rail).borderInlineStartWidth).toBe("0px");

    // Wide: beside the content at the logical end, rail no narrower than the rail minimum.
    const wide = parts("Wide container");
    const rtl = getComputedStyle(wide.frame).direction === "rtl";
    await expect(Math.round(wide.box.rail.top)).toBe(Math.round(wide.box.main.top));
    await expect(rtl ? wide.box.rail.right <= wide.box.main.left : wide.box.rail.left >= wide.box.main.right).toBe(
      true,
    );
    await expect(wide.box.rail.width).toBeGreaterThanOrEqual(17 * rem - 1);
    await expect(getComputedStyle(wide.rail).position).toBe("sticky");
    await expect(getComputedStyle(wide.rail).borderInlineStartWidth).toBe("1px");

    // Very wide: the rail stops at the rail maximum instead of growing with the page.
    const veryWide = parts("Very wide container");
    await expect(veryWide.box.rail.width).toBeLessThanOrEqual(24 * rem + 1);

    // Hidden: no empty column; primary content takes the full row.
    const hidden = parts("Hidden rail");
    await expect(hidden.rail).not.toBeVisible();
    await expect(Math.round(hidden.box.main.width)).toBe(
      Math.round(hidden.rail.parentElement!.getBoundingClientRect().width),
    );

    // Stacked preference: supporting content moves below even with room beside.
    const stacked = parts("Stacked preference");
    await expect(stacked.box.rail.top).toBeGreaterThanOrEqual(stacked.box.main.bottom);
    await expect(getComputedStyle(stacked.rail).position).toBe("static");
    await expect(getComputedStyle(stacked.rail).borderInlineStartWidth).toBe("0px");

    // Navigation column: first in reading order, stacked above content when narrow, then beside
    // it at the logical start within the navigation bounds. The stacked-rail preference does not move it.
    const navigation = (name: string) => {
      const frame = canvas.getByRole("region", { name });
      const nav = frame.querySelector("nav")!;
      const column = nav.parentElement!;
      const content = column.nextElementSibling as HTMLElement;
      return { frame, column, box: { nav: column.getBoundingClientRect(), content: content.getBoundingClientRect() } };
    };
    const narrowNav = navigation("Narrow navigation");
    await expect(narrowNav.box.content.top).toBeGreaterThanOrEqual(narrowNav.box.nav.bottom);
    for (const name of ["Navigation column", "Wide navigation"]) {
      const item = navigation(name);
      const navRtl = getComputedStyle(item.frame).direction === "rtl";
      await expect(Math.round(item.box.nav.top)).toBe(Math.round(item.box.content.top));
      await expect(
        navRtl ? item.box.nav.left >= item.box.content.right : item.box.nav.right <= item.box.content.left,
      ).toBe(true);
      await expect(item.box.nav.width).toBeGreaterThanOrEqual(13 * rem - 1);
      await expect(item.box.nav.width).toBeLessThanOrEqual(16 * rem + 1);
    }
  },
};
