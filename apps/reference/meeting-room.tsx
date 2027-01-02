import { useState } from "react";
import {
  Button,
  Inline,
  MeetingRoom,
  MeetingRoomPreview,
  Notice,
  PageFrame,
  PageHeader,
  Stack,
  Typography,
} from "@becomuna/brentwood";

/** Meeting room (shared.meeting-room). Nothing connects and no camera or microphone is used: the meeting is simulated. */
export function MeetingRoomRoute({ name }: { name: string }) {
  const [step, setStep] = useState<"event" | "preview" | "meeting" | "left">("event");
  const [microphone, setMicrophone] = useState(false);
  const [waiting, setWaiting] = useState([{ id: "jordan", name: "Jordan Lee" }]);
  const [admitted, setAdmitted] = useState(false);
  const title = "Planning meeting";
  const controls = { microphone: { on: microphone, onChange: setMicrophone } };
  return (
    <PageFrame width="wide">
      <PageHeader title={title} />
      <Stack>
        <Typography>Plan the next community learning session together.</Typography>
        {step === "left" && <Notice tone="info">You left the meeting (simulated).</Notice>}
        <Inline>
          <Button onClick={() => setStep("preview")}>Join meeting</Button>
        </Inline>
      </Stack>
      {step === "preview" && (
        <MeetingRoomPreview
          title={title}
          name={name}
          controls={controls}
          onJoin={() => setStep("meeting")}
          onBack={() => setStep("event")}
        />
      )}
      {step === "meeting" && (
        <MeetingRoom
          title={title}
          people={[
            { id: "self", name, self: true, role: "Organizer", microphoneOn: microphone },
            { id: "maya", name: "Maya Bennett", microphoneOn: true, speaking: true },
            ...(admitted ? [{ id: "jordan", name: "Jordan Lee", microphoneOn: false }] : []),
          ]}
          controls={controls}
          waiting={{
            people: waiting,
            onAdmit: () => {
              setAdmitted(true);
              setWaiting([]);
            },
            onDeny: () => setWaiting([]),
          }}
          onLeave={() => setStep("left")}
        />
      )}
    </PageFrame>
  );
}
