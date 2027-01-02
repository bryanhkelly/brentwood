import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { MeetingRoom, MeetingRoomPreview, type MeetingRoomPerson } from "../components/workspace/meeting-room-page";
import { Typography } from "../components/ui/typography";

const meta = {
  title: "07 Product pages/Shared/Meeting room",
  parameters: { layout: "fullscreen" },
  // A meeting opens above the page it belongs to, which stays behind it.
  decorators: [
    (Story) => (
      <>
        <Typography>Community Health Class</Typography>
        <Story />
      </>
    ),
  ],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Stands in for a camera: a drawn figure, never a picture of a person. */
function FictionalCamera({ hue }: { hue: number }) {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="180" fill={`hsl(${hue} 22% 34%)`} />
      <rect x="28" y="0" width="76" height="110" fill={`hsl(${hue} 24% 44%)`} />
      <rect x="236" y="52" width="60" height="80" fill={`hsl(${hue} 26% 28%)`} />
      <circle cx="160" cy="78" r="32" fill={`hsl(${hue + 30} 28% 66%)`} />
      <path d="M88 180c0-44 32-62 72-62s72 18 72 62z" fill={`hsl(${hue + 180} 30% 46%)`} />
    </svg>
  );
}

function FictionalSlides() {
  return (
    <svg viewBox="0 0 960 540" role="img" aria-label="Slide: Checking your blood pressure at home">
      <rect width="960" height="540" fill="#ffffff" />
      <rect width="960" height="14" fill="#155dd7" />
      <g fill="#101d39" fontFamily="sans-serif">
        <text x="70" y="120" fontSize="44" fontWeight="700">
          Checking your blood pressure at home
        </text>
        <g fontSize="30">
          <text x="70" y="220">
            1. Sit and rest for five minutes
          </text>
          <text x="70" y="290">
            2. Keep your arm at heart level
          </text>
          <text x="70" y="360">
            3. Take two readings, a minute apart
          </text>
          <text x="70" y="430">
            4. Write both of them down
          </text>
        </g>
      </g>
    </svg>
  );
}

const names = ["Denise Carter", "Marcus Hill", "Ana Reyes", "Joseph Okafor", "Ruth Simmons", "Lena Park"];
const room: MeetingRoomPerson[] = names.map((name, index) => ({
  id: String(index),
  name,
  self: index === 1,
  ...(index === 0 ? { role: "Organizer" } : {}),
  microphoneOn: index < 2,
  speaking: index === 0,
  ...(index === 3 ? {} : { camera: <FictionalCamera hue={index * 57 + 200} /> }),
}));

function Example({
  people = room,
  share = false,
  organizer = false,
  ...props
}: { people?: MeetingRoomPerson[]; share?: boolean; organizer?: boolean } & Partial<
  Parameters<typeof MeetingRoom>[0]
>) {
  const [microphone, setMicrophone] = useState(true);
  const [camera, setCamera] = useState(true);
  const [screen, setScreen] = useState(false);
  return (
    <MeetingRoom
      title="Community Health Class"
      elapsed="12:04"
      people={people.map((person, index) => ({
        ...person,
        ...(person.self ? { microphoneOn: microphone } : {}),
        ...(person.self && !camera ? { camera: undefined } : {}),
        ...(share && index === 0 ? { screen: <FictionalSlides /> } : {}),
      }))}
      controls={{
        microphone: { on: microphone, onChange: setMicrophone },
        camera: { on: camera, onChange: setCamera },
        // A phone's browser cannot share its screen.
        ...(typeof window === "undefined" || window.innerWidth < 768
          ? {}
          : { screen: { on: screen, onChange: setScreen } }),
        ...(organizer
          ? {
              recording: {
                on: false,
                start: [
                  { label: "Record only the host", onSelect: fn() },
                  { label: "Record whole meeting", onSelect: fn() },
                ],
                onStop: fn(),
              },
            }
          : {}),
      }}
      onLeave={fn()}
      {...props}
    />
  );
}

export const TwoPeople: Story = { render: () => <Example people={room.slice(0, 2)} /> };
export const Everyone: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    // The meeting covers the whole window, outside the page that opened it.
    const canvas = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Mute microphone" }));
    await expect(canvas.getByRole("button", { name: "Unmute microphone" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "People" }));
    await expect(canvas.getByRole("complementary", { name: "People" })).toHaveTextContent("Marcus Hill (you)");
    await userEvent.click(canvas.getByRole("button", { name: "Close people" }));
    await expect(canvas.queryByRole("complementary")).not.toBeInTheDocument();
  },
};
export const SharedScreen: Story = { render: () => <Example share recording /> };
function ExampleReactions() {
  const [hand, setHand] = useState(false);
  const [mine, setMine] = useState<string>();
  const shown: Record<string, string | undefined> = { "1": mine, "2": "👏", "5": "👍" };
  return (
    <Example
      people={room.map((person) => ({
        ...person,
        handRaised: person.self ? hand : person.id === "4",
        ...(shown[person.id] ? { reaction: shown[person.id] as string } : {}),
      }))}
      controls={{
        microphone: { on: true, onChange: fn() },
        camera: { on: true, onChange: fn() },
        ...(typeof window === "undefined" || window.innerWidth < 768 ? {} : { screen: { on: false, onChange: fn() } }),
        hand: { on: hand, onChange: setHand },
        onReact: setMine,
      }}
    />
  );
}
export const Reactions: Story = {
  render: () => <ExampleReactions />,
  play: async () => {
    const screen = within(document.body);
    await userEvent.click(await screen.findByRole("button", { name: "React" }));
    await userEvent.click(screen.getByRole("button", { name: "Celebrate" }));
    await expect(screen.getByText("Marcus Hill 🎉, Ana Reyes 👏, Lena Park 👍")).toBeInTheDocument();
  },
};
export const PeopleWaiting: Story = {
  render: () => (
    <Example
      organizer
      initialPeopleOpen
      waiting={{ people: [{ id: "w", name: "Grace Bell" }], onAdmit: fn(), onDeny: fn() }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    await expect(canvas.getByRole("button", { name: "People, 1 waiting" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Record" }));
    await expect(canvas.getByRole("button", { name: "Record whole meeting" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "People, 1 waiting" }));
    await expect(canvas.getByRole("button", { name: "Admit" })).toBeVisible();
  },
};
export const BeforeJoining: Story = {
  render: () => (
    <MeetingRoomPreview
      title="Community Health Class"
      when="Today, 6:00 – 7:00 PM"
      name="Marcus Hill"
      preview={<FictionalCamera hue={257} />}
      peopleText="Denise Carter and 3 others are here"
      controls={{ microphone: { on: true, onChange: fn() }, camera: { on: true, onChange: fn() } }}
      microphones={[{ id: "m", label: "Laptop microphone" }]}
      cameras={[{ id: "c", label: "Laptop camera" }]}
      onJoin={fn()}
      onBack={fn()}
    />
  ),
};
