import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  theme: create({
    base: "light",
    brandTitle: "Brentwood · Design System V1",
    brandUrl: "?path=/story/00-start-here-welcome--welcome",
    brandTarget: "_self",
    colorPrimary: "#101D39",
    colorSecondary: "#135FDB",
  }),
});
