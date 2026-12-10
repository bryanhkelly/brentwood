import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { MasterDetailWorkspace } from "./master-detail-workspace";

/**
 * Layout Lab, split pane: MasterDetailWorkspace geometry inside a fixed-width frame that stands
 * in for the space a page gives it, so the container behavior is visible at any viewport.
 * One workspace per story, as on a real page.
 */
type LabArgs = Partial<ComponentProps<typeof MasterDetailWorkspace>> & {
  label: string;
  width: string;
  withNavigation?: boolean;
};

const meta = {
  title: "06 Page archetypes/Layout Lab/Split pane",
  parameters: { layout: "fullscreen" },
  render: ({ label, width, withNavigation, ...props }) => (
    <div style={{ padding: "1rem" }}>
      <div data-split-lab-frame="" style={{ width, maxWidth: "none" }}>
        <MasterDetailWorkspace
          title={label + " workspace"}
          navigation={withNavigation ? <p className="p-3">{label} folders</p> : undefined}
          list={<p className="p-3">{label} queue</p>}
          detail={<p className="p-3">{label} selected record</p>}
          onQueueSizeChange={() => {}}
          {...props}
        />
      </div>
    </div>
  ),
} satisfies Meta<LabArgs>;
export default meta;
type Story = StoryObj<typeof meta>;

function panes(canvasElement: HTMLElement) {
  const frame = canvasElement.querySelector<HTMLElement>("[data-split-lab-frame]")!;
  const box = (selector: string) => {
    const element = frame.querySelector<HTMLElement>(selector);
    return element?.getClientRects().length ? element.getBoundingClientRect() : null;
  };
  return {
    rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
    navigation: box("[data-split-navigation]"),
    queue: box("[data-split-queue]"),
    detail: box("[data-split-detail]"),
    sizeControlShown: !!box(".can-split-pane-size"),
    /** a precedes b at the logical start, in LTR or RTL. */
    before: (a: DOMRect, b: DOMRect) =>
      getComputedStyle(frame).direction === "rtl" ? a.left >= b.right - 1 : a.right <= b.left + 1,
  };
}

export const StackedList: Story = {
  args: { label: "Stacked list", width: "36rem", withNavigation: true },
  play: async ({ canvasElement }) => {
    // Stacked: the route's mobileMode chooses the visible pane; navigation leads the list view.
    const p = panes(canvasElement);
    await expect(p.detail).toBeNull();
    await expect(p.queue!.top).toBeGreaterThanOrEqual(p.navigation!.bottom - 1);
    await expect(p.sizeControlShown).toBe(false);
  },
};

export const StackedDetail: Story = {
  args: { label: "Stacked detail", width: "36rem", withNavigation: true, mobileMode: "detail" },
  play: async ({ canvasElement }) => {
    const p = panes(canvasElement);
    await expect(p.queue).toBeNull();
    await expect(p.navigation).toBeNull();
    await expect(p.detail).not.toBeNull();
  },
};

export const TwoPanes: Story = {
  args: { label: "Two panes", width: "52rem", withNavigation: true, mobileMode: "detail" },
  play: async ({ canvasElement }) => {
    // Queue and record side by side whatever the mode; navigation is not yet a column.
    const p = panes(canvasElement);
    await expect(Math.round(p.queue!.top)).toBe(Math.round(p.detail!.top));
    await expect(p.before(p.queue!, p.detail!)).toBe(true);
    await expect(p.queue!.width).toBeGreaterThanOrEqual(14 * p.rem - 1);
    await expect(p.queue!.width).toBeLessThanOrEqual(18 * p.rem + 1);
    await expect(p.navigation).toBeNull();
  },
};

export const ThreePanes: Story = {
  args: { label: "Three panes", width: "62rem", withNavigation: true, queueSize: "wide" },
  play: async ({ canvasElement }) => {
    // Navigation, queue and record in one row; queue widths are not yet offered or honored.
    const p = panes(canvasElement);
    await expect(Math.round(p.navigation!.top)).toBe(Math.round(p.detail!.top));
    await expect(p.before(p.navigation!, p.queue!)).toBe(true);
    await expect(p.before(p.queue!, p.detail!)).toBe(true);
    await expect(p.navigation!.width).toBeGreaterThanOrEqual(10 * p.rem - 1);
    await expect(p.navigation!.width).toBeLessThanOrEqual(13 * p.rem + 1);
    await expect(p.queue!.width).toBeLessThanOrEqual(18 * p.rem + 1);
    await expect(p.sizeControlShown).toBe(false);
  },
};

export const CompactQueue: Story = {
  args: { label: "Compact", width: "80rem", queueSize: "compact" },
  play: async ({ canvasElement }) => {
    const p = panes(canvasElement);
    await expect(p.sizeControlShown).toBe(true);
    await expect(p.queue!.width).toBeGreaterThanOrEqual(12 * p.rem - 1);
    await expect(p.queue!.width).toBeLessThanOrEqual(15 * p.rem + 1);
  },
};

export const WideQueue: Story = {
  args: { label: "Wide", width: "80rem", queueSize: "wide" },
  play: async ({ canvasElement }) => {
    const p = panes(canvasElement);
    await expect(p.queue!.width).toBeGreaterThanOrEqual(18 * p.rem - 1);
    await expect(p.queue!.width).toBeLessThanOrEqual(25 * p.rem + 1);
  },
};

export const Conversation: Story = {
  args: { label: "Conversation", width: "64rem", presentation: "conversation", mobileMode: "detail" },
  play: async ({ canvasElement }) => {
    // Bounded height with both panes beside each other, never taller than three quarters of the viewport.
    const p = panes(canvasElement);
    await expect(Math.round(p.queue!.top)).toBe(Math.round(p.detail!.top));
    await expect(p.detail!.height).toBeLessThanOrEqual(window.innerHeight * 0.75 + 1);
    await expect(p.queue!.width).toBeGreaterThanOrEqual(18 * p.rem - 1);
  },
};
