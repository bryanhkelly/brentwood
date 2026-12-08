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
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const [committed, setCommitted] = useState<string[]>([]);
  const dirty = selected.length !== committed.length || selected.some((item) => !committed.includes(item));
  return (
    <ConversationStudio
      section={hiring ? "People & hiring" : "Enrollment"}
      title={hiring ? "Let’s build your team." : "Let’s make joining easy."}
      introduction="Share your ideas, requirements, examples or notes. We’ll organize the information and ask questions."
      messages={sent.flatMap((body, index) => [
        { id: "user-" + index, author: "user" as const, body },
        { id: "assistant-" + index, author: "assistant" as const, body: "What else should we know?" },
      ])}
      question={hiring ? "Which roles do you need?" : "Who are you welcoming?"}
      choices={(hiring ? ["Instructors", "Facilitators", "Volunteers"] : ["Adults", "Older adults", "Families"]).map(
        (title) => ({ id: title, title }),
      )}
      selected={selected}
      onSelection={(id, checked) => setSelected(checked ? [...selected, id] : selected.filter((item) => item !== id))}
      selectionDirty={dirty}
      draft={draft}
      onDraftChange={setDraft}
      onSubmit={() => {
        setSent((current) => [
          ...current,
          [dirty ? selected.join(", ") || "Choices cleared" : "", draft].filter(Boolean).join("\n"),
        ]);
        setCommitted(selected);
        setDraft("");
      }}
      artifacts={
        <Panel title="Working brief">
          <Typography as="p">
            {[...selected, ...sent].filter(Boolean).join(" · ") || "Share your ideas to start."}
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
