import { configure } from "storybook/test";
import * as a11yAddonAnnotations from "@storybook/addon-a11y/preview";
import { setProjectAnnotations } from "@storybook/react-vite";
import * as projectAnnotations from "./preview";
setProjectAnnotations([a11yAddonAnnotations, projectAnnotations]);

// Stories wait for real timers. The default second is too short on a busy machine; a passing wait is no slower.
configure({ asyncUtilTimeout: 5000 });
