import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConversationQuestion, ConversationStudio, Panel, Typography } from "../index";

const meta = {
  title: "07 Product pages/Administration/Conversational Studio",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({ hiring = false }: { hiring?: boolean }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [detail, setDetail] = useState("");
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState("");
  return (
    <ConversationStudio
      section={hiring ? "People & hiring" : "Enrollment"}
      title={hiring ? "Let’s build your team." : "Let’s make joining easy."}
      introduction="Share your ideas, requirements, examples or notes. We’ll organize the information and ask questions."
      messages={sent ? [{ id: "user", author: "user", body: sent }] : []}
      question={hiring ? "Which roles do you need?" : "Who are you welcoming?"}
      choices={(hiring ? ["Instructors", "Facilitators", "Volunteers"] : ["Adults", "Older adults", "Families"]).map(
        (title) => ({ id: title, title }),
      )}
      selected={selected}
      onSelection={(id, checked) => setSelected(checked ? [...selected, id] : selected.filter((item) => item !== id))}
      detail={detail}
      onDetailChange={setDetail}
      draft={draft}
      onDraftChange={setDraft}
      onSubmit={() => {
        setSent(draft);
        setDraft("");
      }}
      artifacts={
        <Panel title="Working brief">
          <Typography as="p">
            {[...selected, detail, sent].filter(Boolean).join(" · ") || "Share your ideas to start."}
          </Typography>
        </Panel>
      }
    />
  );
}
export const Enrollment: Story = { render: () => <Example /> };
export const Hiring: Story = { render: () => <Example hiring /> };

function QuestionExample() {
  const [selected, setSelected] = useState<string[]>([]);
  const [detail, setDetail] = useState("");
  return (
    <ConversationQuestion
      question="What matters to your community?"
      choices={[
        { id: "skills", title: "Practical skills" },
        { id: "faith", title: "Faith and leadership" },
      ]}
      selected={selected}
      onSelection={(id, checked) => setSelected(checked ? [...selected, id] : selected.filter((item) => item !== id))}
      detail={detail}
      onDetailChange={setDetail}
    />
  );
}
export const Question: Story = { render: () => <QuestionExample /> };
