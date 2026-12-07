import { Button, Inline, Notice, Panel, RecordFacts, Stack } from "@becomuna/brentwood";
import { recordParticipation, type ClassroomEvidence } from "./classroom-evidence";

export function ClassroomEvidencePanel({
  state,
  update,
}: {
  state: ClassroomEvidence;
  update: (state: ClassroomEvidence) => void;
}) {
  return (
    <Panel title="Participant evidence" description="Alex Morgan · Private facilitator workspace">
      <Stack>
        <Notice>
          Connections, responses and observed participation do not establish official attendance or credit.
        </Notice>
        <RecordFacts
          items={[
            { label: "Personal device", value: state.connection },
            { label: "Connection heartbeats", value: String(state.heartbeats) },
            { label: "Recorded activity responses", value: String(state.responses.length) },
            { label: "Participation evidence", value: state.participation.join(", ") || "None recorded" },
          ]}
        />
        <Inline>
          {(
            [
              ["check_in", "Record check-in"],
              ["observed", "Record observation"],
              ["assisted", "Record assisted participation"],
              ["check_out", "Record check-out"],
            ] as const
          ).map(([kind, label]) => (
            <Button
              key={kind}
              variant="outline"
              disabled={recordParticipation(state, kind) === state}
              onClick={() => update(recordParticipation(state, kind))}
            >
              {label}
            </Button>
          ))}
        </Inline>
        {state.responses.map((item) => (
          <RecordFacts
            key={item.releaseKey}
            items={[
              { label: "Released question", value: item.prompt },
              { label: "Recorded private response", value: item.response },
            ]}
          />
        ))}
      </Stack>
    </Panel>
  );
}
