// Server-renders every non-analytics story (analytics stories are owned by the
// intelligence workstream) with React's server renderer. Catches
// components that touch window/document during render, which breaks SSR frameworks.
import { composeStories } from "@storybook/react-vite";
import type React from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as preview from "../../.storybook/preview";

type StoryModule = Parameters<typeof composeStories>[0];
const modules = import.meta.glob<StoryModule>(
  [
    "../../src/components/**/*.stories.tsx",
    "!../../src/components/workspace/report-*.stories.tsx",
    "!../../src/components/workspace/stat-card*.stories.tsx",
    "!../../src/components/workspace/geographic-evidence*.stories.tsx",
    "../../src/reference/*.stories.tsx",
    "!../../src/reference/analytical-report.stories.tsx",
    "!../../src/reference/geographic-reporting.stories.tsx",
    "!../../src/reference/institutional-reporting.stories.tsx",
    "!../../src/reference/executive-dashboard.stories.tsx",
  ],
  { eager: true },
);

describe.each(Object.entries(modules))("%s", (_path, module) => {
  const stories = Object.entries(composeStories(module, preview.default)) as [string, React.ComponentType][];
  it.each(stories)("%s renders on the server", (_name, Story) => {
    const html = renderToString(<Story />);
    expect(html.length).toBeGreaterThan(0);
  });
});
