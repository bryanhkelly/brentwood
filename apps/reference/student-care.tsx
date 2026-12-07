import { Notice, PersonalStudentCarePage, SafeguardingWorkspacePage, StudentServicesPage } from "@becomuna/brentwood";
import type { PilotState } from "./state";

type Props = {
  state: PilotState;
  update: (next: PilotState) => void;
  kind: "studentServices" | "safeguarding" | "studentCare";
};

export function StudentCare({ state, update, kind }: Props) {
  const notice = <Notice>Simulation only. Do not enter actual student or safeguarding information.</Notice>;
  if (kind === "studentCare") {
    return (
      <PersonalStudentCarePage
        status={state.careStatus}
        notice={notice}
        onRequest={() => update({ ...state, careStatus: "requested" })}
      />
    );
  }
  if (kind === "studentServices") {
    return (
      <StudentServicesPage
        learner="Alex Morgan"
        status={state.careStatus}
        notice={notice}
        onReview={() => update({ ...state, careStatus: "reviewed" })}
      />
    );
  }
  return (
    <SafeguardingWorkspacePage
      checklist="Practice safeguarding checklist"
      reviewed={state.safeguardingReviewed}
      canReview
      notice={notice}
      onReview={() => update({ ...state, safeguardingReviewed: true })}
    />
  );
}
