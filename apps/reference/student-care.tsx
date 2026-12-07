import { Button, Notice, PageFrame, PageHeader, RecordFacts, Stack, Surface } from "@becomuna/brentwood";
import type { PilotState } from "./state";

type Props = {
  state: PilotState;
  update: (next: PilotState) => void;
  kind: "studentServices" | "safeguarding" | "studentCare";
};

export function StudentCare({ state, update, kind }: Props) {
  const title =
    kind === "studentServices" ? "Student services" : kind === "safeguarding" ? "Safeguarding" : "Student care";
  return (
    <PageFrame width="reading">
      <PageHeader title={title} subtitle="Fictional reference scenario" />
      <Stack gap="relaxed">
        <Notice>Simulation only. Do not enter actual student or safeguarding information.</Notice>
        <Surface tone="panel" padding="standard">
          <Stack>
            {kind === "studentCare" ? (
              <>
                <RecordFacts
                  label="Learning support"
                  items={[
                    {
                      label: "Request status",
                      value:
                        state.careStatus === "none"
                          ? "Not requested"
                          : state.careStatus === "requested"
                            ? "Awaiting review"
                            : "Reviewed by staff",
                    },
                  ]}
                />
                <Button
                  disabled={state.careStatus !== "none"}
                  onClick={() => update({ ...state, careStatus: "requested" })}
                >
                  Request learning support
                </Button>
              </>
            ) : kind === "studentServices" ? (
              <>
                <RecordFacts
                  label="Support queue"
                  items={[
                    { label: "Learner", value: "Alex Morgan" },
                    { label: "Open requests", value: state.careStatus === "requested" ? "1" : "0" },
                    { label: "Reviewed requests", value: state.careStatus === "reviewed" ? "1" : "0" },
                  ]}
                />
                <Button
                  disabled={state.careStatus !== "requested"}
                  onClick={() => update({ ...state, careStatus: "reviewed" })}
                >
                  Mark support request reviewed
                </Button>
              </>
            ) : (
              <>
                <RecordFacts
                  label="Restricted staff review"
                  items={[
                    { label: "Synthetic record", value: "Practice safeguarding checklist" },
                    { label: "Review status", value: state.safeguardingReviewed ? "Reviewed" : "Pending" },
                  ]}
                />
                <Button
                  disabled={state.safeguardingReviewed}
                  onClick={() => update({ ...state, safeguardingReviewed: true })}
                >
                  Record checklist review
                </Button>
              </>
            )}
          </Stack>
        </Surface>
      </Stack>
    </PageFrame>
  );
}
