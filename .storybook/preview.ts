import type { Decorator, Preview } from "@storybook/react-vite";
import "../src/storybook.css";
import { createElement } from "react";
import { ProductPageReviewShell } from "../src/reference/fixtures/product-page-review-shell";

declare const __BRENTWOOD_THEME__: string | undefined;
declare const __BRENTWOOD_DENSITY__: string | undefined;
declare const __BRENTWOOD_DIRECTION__: string | undefined;
// The interaction suite can run every story in another theme or density:
// BRENTWOOD_THEME=dark npm run test:storybook
const initialTheme = typeof __BRENTWOOD_THEME__ === "string" ? __BRENTWOOD_THEME__ : "light";
const initialDensity = typeof __BRENTWOOD_DENSITY__ === "string" ? __BRENTWOOD_DENSITY__ : "standard";
const initialDirection = typeof __BRENTWOOD_DIRECTION__ === "string" ? __BRENTWOOD_DIRECTION__ : "ltr";

/** Applies theme, density and direction the way an application would: on <html>. */
const withAppearance: Decorator = (Story, context) => {
  // Stories are also rendered on the server (tests/ssr), where there is no document.
  if (typeof document === "undefined") return Story();
  const root = document.documentElement;
  const theme = String(context.globals.theme ?? initialTheme);
  const density = String(context.globals.density ?? initialDensity);
  const direction = String(context.globals.direction ?? initialDirection);
  if (theme === "light") root.removeAttribute("data-theme");
  else root.dataset.theme = theme;
  if (density === "standard") root.removeAttribute("data-density");
  else root.dataset.density = density;
  if (direction === "ltr") root.removeAttribute("dir");
  else root.dir = direction;
  return Story();
};

// Known promoted pages that previously lacked application context. Legacy stories with their own
// ProductShell and dedicated display/assessment experiences must not receive a second shell.
const shellReviewTitles = new Set([
  "07 Product pages/Learner/Class",
  "07 Product pages/Learner/My learning",
  "07 Product pages/Learner/Learning records",
  "07 Product pages/Learner/Assignments and grades",
  "07 Product pages/Instruction/Class workspace",
  "07 Product pages/Instruction/Assessment scoring",
  "07 Product pages/Instruction/Attendance",
  "07 Product pages/Administration/Class administration",
  "07 Product pages/Administration/Classes",
  "07 Product pages/Administration/Deployments",
  "07 Product pages/Administration/Deployment record",
  "07 Product pages/Administration/Organizations",
  "07 Product pages/Administration/Organization record",
  "07 Product pages/Administration/Site profile",
  "07 Product pages/Administration/Program profile",
  "07 Product pages/Administration/Course profile",
  "07 Product pages/Administration/Interest events",
  "07 Product pages/Shared/Study groups",
  "07 Product pages/Shared/Collaboration and scheduling",
  "07 Product pages/Shared/Calendar and event detail",
  "07 Product pages/Shared/Person profile",
  "07 Product pages/Shared/Professional profile",
  "07 Product pages/Shared/Notifications",
  "07 Product pages/Shared/Messages",
  "07 Product pages/Administration/Enrollment",
  "07 Product pages/Shared/Registration",
]);
const withProductPageShell: Decorator = (Story, context) =>
  shellReviewTitles.has(context.title)
    ? createElement(ProductPageReviewShell, { title: context.title, children: Story() })
    : Story();

const preview: Preview = {
  decorators: [withAppearance, withProductPageShell],
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: {
        title: "Theme",
        icon: "contrast",
        dynamicTitle: true,
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
          { value: "system", title: "System" },
        ],
      },
    },
    density: {
      description: "Density",
      toolbar: {
        title: "Density",
        icon: "component",
        dynamicTitle: true,
        items: [
          { value: "standard", title: "Standard" },
          { value: "compact", title: "Compact" },
          { value: "comfortable", title: "Comfortable" },
        ],
      },
    },
    direction: {
      description: "Text direction",
      toolbar: {
        title: "Direction",
        icon: "transfer",
        dynamicTitle: true,
        items: [
          { value: "ltr", title: "Left to right" },
          { value: "rtl", title: "Right to left" },
        ],
      },
    },
  },
  initialGlobals: { theme: initialTheme, density: initialDensity, direction: initialDirection },
  parameters: {
    a11y: { test: "error" },
    viewport: {
      options: {
        phone: { name: "Phone / 390", styles: { width: "390px", height: "844px" } },
        smallPhone: { name: "Small phone / 320", styles: { width: "320px", height: "640px" } },
        tablet: { name: "Tablet / 768", styles: { width: "768px", height: "1024px" } },
        laptop: { name: "Laptop / 1280", styles: { width: "1280px", height: "800px" } },
        desktop: { name: "Desktop / 1440", styles: { width: "1440px", height: "900px" } },
      },
    },
    options: {
      storySort: {
        order: [
          "00 Start here",
          "01 Foundations",
          "02 Primitives",
          "03 Components",
          "04 Composites",
          "05 Interaction patterns",
          "06 Page archetypes",
          "07 Product pages",
          "08 Quality lab",
          "09 Developer resources",
        ],
      },
    },
  },
  tags: ["autodocs"],
};
export default preview;
