import { useState } from "react";
import { ClassroomConnectPage, type AssessmentResponse, type PairingCommandState } from "@becomuna/brentwood";
import { classroomPromptKey, restoreClassroomLearner } from "../../src/reference/fixtures/classroom-state";
import type { PilotState } from "./state";
import { classPath } from "./routes";

export function ClassroomConnectExperience({
  state,
  update,
  go,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const [code, setCode] = useState("");
  const [command, setCommand] = useState<PairingCommandState>({ kind: "idle" });
  const [draft, setDraft] = useState<{ key: string; value: AssessmentResponse }>({ key: "", value: "" });
  const learner = restoreClassroomLearner(state.classroomLearner, state.classroom);
  const prompt = state.classroom.prompt;
  const key = classroomPromptKey(prompt);
  const answer = learner.response?.value ?? (draft.key === key ? draft.value : "");
  const valid =
    typeof answer === "string" &&
    !!answer.trim() &&
    (!prompt?.choices?.length || prompt.choices.some((_, index) => String(index) === answer));
  return (
    <ClassroomConnectPage
      title="AI & Digital Skills · fictional session"
      connection={{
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
          update({ ...state, classroomLearner: { pairedCode: join.code, response: null } });
          setCommand({ kind: "accepted", detail: "Example device connected." });
        },
        onLeave: () => {
          update({ ...state, classroomLearner: { pairedCode: null, response: null } });
          setCode("");
          setCommand({ kind: "idle" });
        },
        onRecheck: () => setCommand({ kind: "idle" }),
      }}
      response={{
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
        command: learner.response ? { kind: "accepted", detail: "Response recorded privately." } : { kind: "idle" },
        canSubmit: !!learner.pairedCode && !!prompt,
        valid,
        onSubmit: () => {
          if (!valid || typeof answer !== "string" || !learner.pairedCode || !prompt || learner.response) return;
          update({
            ...state,
            classroomLearner: { ...learner, response: { promptKey: key, value: answer.trim().slice(0, 1000) } },
          });
        },
      }}
      onOpenClass={() => go(classPath("digital"))}
    />
  );
}
