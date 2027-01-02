import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookOpen, CheckCircle2, MessageSquare } from "lucide-react";
import { expect, fn, screen, userEvent } from "storybook/test";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Typography } from "../components/ui/typography";
import {
  ClassRoomActivities,
  ClassRoomActivity,
  ClassRoomAttendance,
  type ClassRoomAttendee,
} from "../components/workspace/class-room-panels";
import { ClassroomDisplayPage } from "../components/workspace/facilitated-learning";
import { MeetingRoom, type MeetingRoomPanel, type MeetingRoomPerson } from "../components/workspace/meeting-room-page";

const meta = {
  title: "07 Product pages/Shared/Class room",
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
/** A pattern that looks like a join code but opens nothing. */
function fictionalQr() {
  const size = 29;
  const ink = Array.from({ length: size * size }, (_, index) => index)
    .filter((index) => (index * 7919) % 13 < 6)
    .map((index) => `M${index % size} ${Math.floor(index / size)}h1v1h-1z`)
    .join("");
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><path fill="white" d="M0 0h${size}v${size}h-${size}z"/><path d="${ink}"/></svg>`,
    )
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
const results = [
  { label: "Rest quietly for five minutes", count: 11 },
  { label: "Drink a cup of coffee", count: 1 },
  { label: "Walk up the stairs", count: 2 },
];
const choices = results.map((result) => result.label);
const activity = { from: "Denise Carter", title: question, choices };

function Answer() {
  const [value, onChange] = useState("");
  const [sent, setSent] = useState(false);
  return <ClassRoomActivity {...activity} answer={{ value, onChange, sent, onSend: () => setSent(true) }} />;
}

const save = fn();
function Attendance() {
  const [people, setPeople] = useState<ClassRoomAttendee[]>([
    { id: "marcus", name: "Marcus Hill", place: "Online", mark: "present" },
    { id: "ana", name: "Ana Reyes", place: "Online", mark: "present" },
    { id: "grace", name: "Grace Bell", place: "In Harbor Hall", mark: "late" },
    { id: "joseph", name: "Joseph Okafor", place: "Online" },
    { id: "ruth", name: "Ruth Simmons", place: "Not here", mark: "absent", needsReason: true },
  ]);
  const change = (id: string, next: Partial<ClassRoomAttendee>) =>
    setPeople((current) => current.map((person) => (person.id === id ? { ...person, ...next } : person)));
  return (
    <ClassRoomAttendance
      people={people}
      marks={[
        { value: "present", label: "Present" },
        { value: "late", label: "Late" },
        { value: "absent", label: "Absent" },
      ]}
      onMark={(id, mark) => change(id, { mark, needsReason: mark === "absent" })}
      onReason={(id, reason) => change(id, { reason })}
      onSave={save}
    />
  );
}

const show = (label: string) => ({ label, onSelect: fn() });
const end = fn();
const teaching: MeetingRoomPanel[] = [
  {
    id: "activities",
    label: "Activities",
    badge: 1,
    icon: <BookOpen aria-hidden="true" />,
    content: (
      <ClassRoomActivities
        current={{
          title: question,
          detail: "14 of 18 answered",
          commands: [{ ...show("Hide results"), primary: true }, show("Close question")],
        }}
        hands={[{ id: "ana", name: "Ana Reyes", onLower: fn() }]}
        planned={[
          { id: "1", kind: "video", title: "Checking your pulse", detail: "Video", action: show("Play") },
          { id: "2", kind: "question", title: "Which reading is high?", detail: "Question", action: show("Show") },
          { id: "3", kind: "task", title: "My health plan", detail: "Written answer", action: show("Show") },
        ]}
        composer={<Textarea aria-label="Question" rows={2} />}
        onEnd={end}
      />
    ),
  },
  { id: "attendance", label: "Attendance", icon: <CheckCircle2 aria-hidden="true" />, content: <Attendance /> },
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
    content={{
      label: "Current activity",
      content: <ClassRoomActivity {...activity} results={results} answered="14 of 18 people have answered" />,
    }}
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
export const TeacherActivities: Story = {
  render: () => <Teacher panel="activities" />,
  play: async () => {
    end.mockClear();
    await userEvent.click(await screen.findByRole("button", { name: "End class" }));
    await expect(end).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "End for everyone" }));
    await expect(end).toHaveBeenCalledOnce();
  },
};
export const TeacherAttendance: Story = {
  render: () => <Teacher panel="attendance" />,
  play: async () => {
    save.mockClear();
    const button = await screen.findByRole("button", { name: "Save attendance" });
    await userEvent.click(button);
    await expect(screen.getByRole("alert")).toHaveTextContent("An absence needs a reason.");
    await expect(save).not.toHaveBeenCalled();
    await userEvent.type(screen.getByLabelText(/Reason for Ruth Simmons/), "Called ahead");
    await userEvent.click(button);
    await expect(save).toHaveBeenCalledOnce();
  },
};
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
  play: async () => {
    const send = await screen.findByRole("button", { name: "Send answer" });
    await userEvent.click(send);
    await expect(screen.getByRole("alert")).toHaveTextContent("Give an answer first.");
    await userEvent.click(screen.getByRole("radio", { name: choices[0]! }));
    await userEvent.click(send);
    await expect(screen.getByRole("button", { name: "Answer sent" })).toBeDisabled();
  },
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
    <ClassroomDisplayPage
      state={{ kind: "ready" }}
      title="Community Health Class"
      place="Harbor Hall"
      people={room(-1)}
      content={{
        label: "Current activity",
        content: <ClassRoomActivity {...activity} results={results} answered="14 of 18 people have answered" large />,
      }}
      join={{ code: "DEMO-ABCDE", expiresLabel: "10:30 AM", qr: { kind: "ready", imageSrc: fictionalQr() } }}
    />
  ),
};
