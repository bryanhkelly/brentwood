import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookOpen, CheckCircle2, CircleHelp, ClipboardList, MessageSquare, PlayCircle } from "lucide-react";
import { fn } from "storybook/test";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Typography } from "../components/ui/typography";
import { ProgressBar } from "../components/ui/progress";
import {
  ClassroomScreen,
  MeetingRoom,
  type MeetingRoomPanel,
  type MeetingRoomPerson,
} from "../components/workspace/meeting-room-page";

const meta = {
  title: "07 Product pages/Shared/Class room proposal",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function FictionalCamera({ hue }: { hue: number }) {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="180" fill={`hsl(${hue} 22% 34%)`} />
      <rect x="28" y="0" width="76" height="110" fill={`hsl(${hue} 24% 44%)`} />
      <circle cx="160" cy="78" r="32" fill={`hsl(${hue + 30} 28% 66%)`} />
      <path d="M88 180c0-44 32-62 72-62s72 18 72 62z" fill={`hsl(${hue + 180} 30% 46%)`} />
    </svg>
  );
}
const names = ["Denise Carter", "Marcus Hill", "Ana Reyes", "Joseph Okafor", "Ruth Simmons"];
const room = (self: number): MeetingRoomPerson[] =>
  names.map((name, index) => ({
    id: name,
    name,
    self: index === self,
    ...(index === 0 ? { role: "Teacher" } : {}),
    microphoneOn: index === 0,
    speaking: index === 0,
    handRaised: index === 2,
    ...(index === 3 ? {} : { camera: <FictionalCamera hue={index * 57 + 200} /> }),
  }));

const question = "What should you do before you take your blood pressure?";
const choices = [
  { text: "Rest quietly for five minutes", count: 11 },
  { text: "Drink a cup of coffee", count: 1 },
  { text: "Walk up the stairs", count: 2 },
];

function Results({ large = false }: { large?: boolean }) {
  return (
    <div className="grid gap-6">
      <Typography as="h2" variant={large ? "page" : "section"}>
        {question}
      </Typography>
      {choices.map((choice) => (
        <div key={choice.text} className="grid gap-2">
          <ProgressBar label={choice.text} value={choice.count} max={14} valueText={String(choice.count)} showValue />
        </div>
      ))}
      <Typography tone="muted">14 of 18 people have answered</Typography>
    </div>
  );
}

function Answer() {
  const [value, setValue] = useState(0);
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <div className="grid gap-1">
        <Typography tone="muted">Question from Denise Carter</Typography>
        <Typography as="h2" variant="section">
          {question}
        </Typography>
      </div>
      <fieldset className="grid gap-3" disabled={sent}>
        <legend className="sr-only">Your answer</legend>
        {choices.map((choice, index) => (
          <label
            key={choice.text}
            className={`flex min-h-14 items-center gap-3 border px-4 ${index === value ? "border-primary bg-muted" : "border-border"}`}
          >
            <input type="radio" name="answer" checked={index === value} onChange={() => setValue(index)} />
            <Typography as="span">{choice.text}</Typography>
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-center gap-4">
        <Button size="lg" disabled={sent} onClick={() => setSent(true)}>
          {sent ? "Answer sent" : "Send answer"}
        </Button>
        <Typography variant="caption" tone="muted">
          Only your teacher sees your answer.
        </Typography>
      </div>
    </div>
  );
}

function Item({ icon, title, detail, action }: { icon: ReactNode; title: string; detail: string; action: ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-b border-border py-3 [&>svg]:size-5 [&>svg]:shrink-0">
      {icon}
      <span className="min-w-0 flex-1">
        <Typography as="span" className="block">
          {title}
        </Typography>
        <Typography as="span" variant="caption" tone="muted" className="block">
          {detail}
        </Typography>
      </span>
      {action}
    </li>
  );
}

const teaching: MeetingRoomPanel[] = [
  {
    id: "activities",
    label: "Activities",
    icon: <BookOpen aria-hidden="true" />,
    content: (
      <div className="flex flex-1 flex-col gap-4">
        <div className="grid gap-3 bg-muted p-4">
          <Typography variant="label">Everyone sees this now</Typography>
          <Typography>Question: before you take your blood pressure</Typography>
          <Typography variant="caption" tone="muted">
            14 of 18 answered
          </Typography>
          <div className="flex flex-wrap gap-2">
            <Button size="sm">Show results</Button>
            <Button size="sm" variant="outline">
              Close question
            </Button>
          </div>
        </div>
        <div>
          <Typography as="h3" variant="label">
            Next in this class
          </Typography>
          <ul>
            <Item
              icon={<PlayCircle aria-hidden="true" />}
              title="Checking your pulse"
              detail="Video, 4 minutes"
              action={
                <Button size="sm" variant="outline">
                  Play
                </Button>
              }
            />
            <Item
              icon={<CircleHelp aria-hidden="true" />}
              title="Which reading is high?"
              detail="Question"
              action={
                <Button size="sm" variant="outline">
                  Show
                </Button>
              }
            />
            <Item
              icon={<ClipboardList aria-hidden="true" />}
              title="My health plan"
              detail="Written answer"
              action={
                <Button size="sm" variant="outline">
                  Show
                </Button>
              }
            />
          </ul>
        </div>
        <Button variant="outline">Ask a quick question</Button>
        <Button variant="destructive" className="mt-auto">
          End class
        </Button>
      </div>
    ),
  },
  {
    id: "attendance",
    label: "Attendance",
    icon: <CheckCircle2 aria-hidden="true" />,
    content: (
      <div className="grid gap-3">
        <Typography tone="muted">You mark attendance. Joining the meeting does not.</Typography>
        <ul>
          {[
            ["Marcus Hill", "Online", "Present"],
            ["Ana Reyes", "Online", "Present"],
            ["Grace Bell", "In Harbor Hall", "Late"],
            ["Joseph Okafor", "Online", ""],
            ["Ruth Simmons", "Not here", "Absent"],
          ].map(([name, place, mark]) => (
            <Item
              key={name}
              icon={null}
              title={name!}
              detail={place!}
              action={
                <span className="flex gap-1">
                  {["Present", "Late", "Absent"].map((label) => (
                    <Button key={label} size="sm" variant={mark === label ? "default" : "outline"}>
                      {label}
                    </Button>
                  ))}
                </span>
              }
            />
          ))}
        </ul>
        <label className="grid gap-1">
          <Typography as="span" variant="label">
            Why was Ruth Simmons absent?
          </Typography>
          <Textarea rows={2} defaultValue="Called ahead: doctor's appointment" />
        </label>
        <Button>Save attendance</Button>
      </div>
    ),
  },
];
const chat = (badge?: number): MeetingRoomPanel => ({
  id: "chat",
  label: "Chat",
  icon: <MessageSquare aria-hidden="true" />,
  ...(badge ? { badge } : {}),
  content: (
    <div className="flex flex-1 flex-col gap-4">
      {[
        ["Ana Reyes", "6:09 PM", "Does it matter which arm I use?"],
        ["Denise Carter", "6:10 PM", "Use the same arm each time. Good question."],
      ].map(([name, time, text]) => (
        <div key={text} className="grid gap-1">
          <span className="flex items-baseline gap-2">
            <Typography as="span" variant="label">
              {name}
            </Typography>
            <Typography as="span" variant="caption" tone="muted">
              {time}
            </Typography>
          </span>
          <Typography>{text}</Typography>
        </div>
      ))}
      <div className="mt-auto grid gap-2">
        <Textarea aria-label="Message to the class" placeholder="Message the class" rows={2} />
        <Button>Send</Button>
      </div>
    </div>
  ),
});
const on = { on: true, onChange: fn() };
const off = { on: false, onChange: fn() };

const Teacher = ({ panel }: { panel: string }) => (
  <MeetingRoom
    title="Community Health Class"
    note="Session 3 of 12"
    elapsed="12:04"
    people={room(0)}
    content={{ label: "Current activity", content: <Results /> }}
    controls={{
      microphone: on,
      camera: on,
      screen: off,
      recording: { on: false, start: [{ label: "Record only me", onSelect: fn() }], onStop: fn() },
    }}
    panels={[...teaching, chat(1)]}
    initialPanel={panel}
    leaveLabel="Leave class"
    onLeave={fn()}
  />
);
export const TeacherActivities: Story = { render: () => <Teacher panel="activities" /> };
export const TeacherAttendance: Story = { render: () => <Teacher panel="attendance" /> };
export const LearnerOnline: Story = {
  render: () => (
    <MeetingRoom
      title="Community Health Class"
      note="Session 3 of 12"
      elapsed="12:04"
      people={room(1)}
      content={{ label: "Current activity", content: <Answer /> }}
      controls={{ microphone: off, camera: on, hand: off }}
      panels={[chat(1)]}
      leaveLabel="Leave class"
      onLeave={fn()}
    />
  ),
};
export const LearnerInRoom: Story = {
  render: () => (
    <MeetingRoom
      title="Community Health Class"
      note="You are in Harbor Hall. Sound is on the room screen."
      people={[]}
      content={{ label: "Current activity", content: <Answer /> }}
      controls={{ hand: off }}
      panels={[chat(1)]}
      leaveLabel="Leave class"
      onLeave={fn()}
    />
  ),
};
export const RoomScreen: Story = {
  render: () => (
    <ClassroomScreen
      title="Community Health Class"
      place="Harbor Hall"
      people={room(-1)}
      content={{ label: "Current activity", content: <Results large /> }}
      join={
        <div className="grid gap-1">
          <Typography>Answer on your phone</Typography>
          <Typography variant="section">Code HK4 7PQ</Typography>
          <Typography tone="muted">Open your class in Becomuna and choose Join class</Typography>
        </div>
      }
    />
  ),
};
