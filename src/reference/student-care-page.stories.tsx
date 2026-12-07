import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PersonalStudentCarePage } from "../index";

const meta = { title: "07 Product pages/Shared/Student care", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return <PersonalStudentCarePage status={flag ? "requested" : "none"} onRequest={() => setFlag(true)} />;
}

export const Reference: Story = { render: () => <Example /> };
