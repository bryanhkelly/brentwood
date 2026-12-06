import type { Decorator, Preview } from "@storybook/react-vite";
import "../src/storybook.css";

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

const preview: Preview = {
  decorators: [withAppearance],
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
          "07 Reference experiences",
          "08 Quality lab",
          "09 Developer resources",
        ],
      },
    },
  },
  tags: ["autodocs"],
};
export default preview;
