import "@fontsource-variable/dm-sans";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import type {Preview} from "@storybook/react-vite";
import "../src/styles.css";
const preview:Preview={parameters:{a11y:{test:"error"}},tags:["autodocs"]};
export default preview;
