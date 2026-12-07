import { useState, type ComponentProps } from "react";
import { ClassroomConnectPage, ClassroomPromptResponse, DevicePairingPanel, Stack, type AssessmentResponse, type PairingCommandState } from "@becomuna/brentwood";
import { classroomPromptKey, restoreClassroomLearner } from "../../src/reference/fixtures/classroom-state";
import type { PilotState } from "./state";
import { classPath } from "./routes";
import { connectDevice, disconnectDevice, heartbeatDevice, recordClassroomResponse } from "./classroom-evidence";

export function ClassroomConnectExperience({
  state,
  update,
  go,
  embedded = false,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  embedded?: boolean;
}) {
  const [code, setCode] = useState("");
  const [command, setCommand] = useState<PairingCommandState>({ kind: "idle" });
  const [draft, setDraft] = useState<{ key: string; value: AssessmentResponse }>({ key: "", value: "" });
  const learner = restoreClassroomLearner(state.classroomLearner, state.classroom);
  const prompt = state.classroom.prompt;
  const key = classroomPromptKey(prompt);
  const receipt = state.classroomEvidence.responses.find((item) => item.releaseKey === key);
  const savedAnswer = learner.response?.value ?? receipt?.response;
  const answer = savedAnswer ?? (draft.key === key ? draft.value : "");
  const valid =
    typeof answer === "string" &&
    !!answer.trim() &&
    (!prompt?.choices?.length || prompt.choices.some((_, index) => String(index) === answer));
  const connection: ComponentProps<typeof DevicePairingPanel> = {
        code,
        onCodeChange: setCode,
        connection: learner.pairedCode
          ? { kind: "connected", roomLabel: "Community Learning Center" }
          : { kind: "not-connected" },
        command,
        canPair: !!state.classroom.join,
        canLeave: true,
        onPair: () => {
          const join = state.classroom.join;
          if (!join || join.code !== code.trim().toUpperCase()) {
            setCommand({ kind: "failed", detail: "The example code is not current." });
            return;
          }
          update({
            ...state,
            classroomLearner: { pairedCode: join.code, response: null },
            classroomEvidence: connectDevice(state.classroomEvidence),
          });
          setCommand({ kind: "accepted", detail: "Example device connected." });
        },
        onLeave: () => {
          update({
            ...state,
            classroomLearner: { pairedCode: null, response: null },
            classroomEvidence: disconnectDevice(state.classroomEvidence),
          });
          setCode("");
          setCommand({ kind: "idle" });
        },
        onRecheck: () => {
          if (learner.pairedCode) {
            update({ ...state, classroomEvidence: heartbeatDevice(state.classroomEvidence) });
            setCommand({ kind: "accepted", detail: "Connection heartbeat recorded." });
          } else setCommand({ kind: "idle" });
        },
  };
  const response: ComponentProps<typeof ClassroomPromptResponse> = {
        state:
          prompt && learner.pairedCode
            ? {
                kind: "open",
                question: {
                  id: key,
                  prompt: prompt.text,
                  kind: prompt.choices?.length ? "single" : "text",
                  options: prompt.choices?.map((label, index) => ({ id: String(index), label })),
                },
              }
            : { kind: "waiting", detail: "Pair with the facilitator and wait for a released question." },
        value: answer,
        onChange: (value) => setDraft({ key, value }),
        command: savedAnswer ? { kind: "accepted", detail: "Response recorded privately." } : { kind: "idle" },
        canSubmit: !!learner.pairedCode && !!prompt && !savedAnswer,
        valid,
        onSubmit: () => {
          if (!valid || typeof answer !== "string" || !learner.pairedCode || !prompt || savedAnswer) return;
          const evidence = recordClassroomResponse(state.classroomEvidence, prompt, answer);
          if (evidence === state.classroomEvidence) return;
          update({
            ...state,
            classroomLearner: { ...learner, response: { promptKey: key, value: answer.trim().slice(0, 1000) } },
            classroomEvidence: evidence,
          });
        },
  };
  if (embedded) {
    return (
      <Stack>
        <DevicePairingPanel {...connection} />
        <ClassroomPromptResponse {...response} />
      </Stack>
    );
  }
  return (
    <ClassroomConnectPage
      title="AI & Digital Skills · fictional session"
      connection={connection}
      response={response}
      onOpenClass={() => go(classPath("digital"))}
    />
  );
}
