import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstitutionalSettingsPage } from "../index";

const meta = { title: "07 Product pages/Administration/Settings", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [settings, setSettings] = useState({ email: "office@example.org", timezone: "America/Los_Angeles" });
  return <InstitutionalSettingsPage organization="Example organization" settings={settings} onSave={setSettings} />;
}

export const Reference: Story = { render: () => <Example /> };
