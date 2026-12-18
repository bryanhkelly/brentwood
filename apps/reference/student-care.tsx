import { useState, type ReactNode } from "react";
import {
  Notice,
  PersonalStudentCarePage,
  SafeguardingWorkspacePage,
  Select,
  StudentServicesPage,
  type PageCommandState,
  type SafeguardingObservation,
  type StudentCareRecord,
} from "@becomuna/brentwood";
import { routes } from "./routes";
import type { PilotState } from "./state";

type Props = {
  state: PilotState;
  update: (next: PilotState) => void;
  kind: "studentServices" | "safeguarding" | "studentCare";
};

const learner = { id: "alex-morgan", name: "Alex Morgan" };
const idle: PageCommandState = { kind: "idle" };

/** The fictional learner's support request as a care record. */
function supportRecords(state: PilotState): StudentCareRecord[] {
  return state.careStatus === "none"
    ? []
    : [
        {
          id: "learning-support",
          typeLabel: "Intervention / support plan",
          stateLabel: state.careStatus === "requested" ? "Awaiting review" : "Reviewed by staff",
        },
      ];
}

const practiceConcern: SafeguardingObservation = {
  received: "Practice report",
  category: "Welfare or self-harm concern",
  source: "Directly observed",
  observedAt: "Practice time",
  observation: "Simulation only. No actual learner information.",
  actionTaken: "Simulation only. Followed the practice escalation steps.",
};

const caseStates = ["open", "triaged", "investigating", "resolved", "closed"] as const;

function StudentServicesRoute({ state, update, notice }: Omit<Props, "kind"> & { notice: ReactNode }) {
  const [lookup, setLookup] = useState({ personId: "" });
  const [lookupCommand, setLookupCommand] = useState(idle);
  const [plan, setPlan] = useState({ personId: "", goals: "{}" });
  const [planCommand, setPlanCommand] = useState(idle);
  const records = supportRecords(state);
  return (
    <StudentServicesPage
      access="operational"
      safeguardingHref={"#" + routes.safeguarding.path}
      notice={notice}
      learner={learner.name}
      status={state.careStatus}
      onReview={() => update({ ...state, careStatus: "reviewed" })}
      renderStudentPicker={({ id, value, onChange, disabled, required }) => (
        <Select
          id={id}
          value={value}
          disabled={disabled}
          required={required}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Choose a student</option>
          <option value={learner.id}>{learner.name}</option>
        </Select>
      )}
      commands={{
        recordLookup: {
          draft: lookup,
          onDraftChange: (next) => {
            setLookup(next);
            setLookupCommand(idle);
          },
          errors: lookup.personId ? {} : { personId: "Choose a student." },
          dirty: !!lookup.personId,
          command: lookupCommand,
          onSubmit: () => setLookupCommand({ kind: "accepted", detail: "Read complete." }),
          result:
            lookupCommand.kind === "accepted"
              ? {
                  subjectLabel: learner.name,
                  records: [
                    ...records.map((record) => ({
                      id: record.id,
                      typeLabel: "support_plan",
                      stateLabel: record.stateLabel,
                      details: [{ label: "source", value: "Learner request" }],
                    })),
                    ...(state.safeguardingReviewed
                      ? [
                          {
                            id: "practice-checklist",
                            typeLabel: "safeguarding_case",
                            stateLabel: "Checklist reviewed",
                            caseHref: "#" + routes.safeguarding.path,
                            details: [{ label: "checklist", value: "Practice safeguarding checklist" }],
                          },
                        ]
                      : []),
                  ],
                }
              : undefined,
        },
        supportPlan: {
          draft: plan,
          onDraftChange: (next) => {
            setPlan(next);
            setPlanCommand(idle);
          },
          errors: {
            ...(plan.personId ? {} : { personId: "Choose a student." }),
            ...(/^\s*\{[\s\S]*\}\s*$/.test(plan.goals) ? {} : { goals: "Goals must be a JSON object." }),
          },
          dirty: plan.personId !== "" || plan.goals !== "{}",
          command: planCommand,
          onSubmit: () => {
            setPlanCommand({ kind: "accepted", detail: "Changes saved." });
            if (state.careStatus === "none") update({ ...state, careStatus: "requested" });
          },
        },
      }}
    />
  );
}

function SafeguardingRoute({ state, update, notice }: Omit<Props, "kind"> & { notice: ReactNode }) {
  const [caseState, setCaseState] = useState<(typeof caseStates)[number] | undefined>();
  const [triage, setTriage] = useState({ reason: "" });
  const [triageCommand, setTriageCommand] = useState(idle);
  const [decision, setDecision] = useState({ reason: "" });
  const [decisionCommand, setDecisionCommand] = useState(idle);
  const next = caseState ? caseStates[caseStates.indexOf(caseState) + 1] : undefined;
  return (
    <SafeguardingWorkspacePage
      access="authorized"
      studentServicesHref={"#" + routes.studentServices.path}
      intakeHref={"#" + routes.safeguarding.path}
      notice={notice}
      checklist="Practice safeguarding checklist"
      reviewed={state.safeguardingReviewed}
      canReview
      onReview={() => update({ ...state, safeguardingReviewed: true })}
      intake={{
        state: { kind: "ready", isEmpty: !!caseState },
        items: caseState
          ? []
          : [
              {
                id: "practice-report",
                observation: practiceConcern,
                triage: {
                  draft: triage,
                  onDraftChange: (value) => {
                    setTriage(value);
                    setTriageCommand(idle);
                  },
                  errors: triage.reason.trim() ? {} : { reason: "Document the triage rationale." },
                  dirty: !!triage.reason,
                  command: triageCommand,
                  onSubmit: () => {
                    setTriageCommand({ kind: "accepted", detail: "Case accepted for review." });
                    setCaseState("triaged");
                  },
                },
              },
            ],
      }}
      caseRecord={
        caseState && {
          state: { kind: "ready" },
          stateLabel: caseState,
          transition: next && {
            nextStateLabel: next,
            form: {
              draft: decision,
              onDraftChange: (value) => {
                setDecision(value);
                setDecisionCommand(idle);
              },
              errors: decision.reason.trim() ? {} : { reason: "Document the decision and follow-up." },
              dirty: !!decision.reason,
              command: decisionCommand,
              onSubmit: () => {
                setCaseState(next);
                setDecision({ reason: "" });
                setDecisionCommand({ kind: "accepted", detail: "Case state recorded." });
              },
            },
          },
          observations: { state: { kind: "ready" }, items: [{ id: "practice-report", ...practiceConcern }] },
        }
      }
    />
  );
}

export function StudentCare({ state, update, kind }: Props) {
  const notice = <Notice>Simulation only. Do not enter actual student or safeguarding information.</Notice>;
  if (kind === "studentCare") {
    return (
      <PersonalStudentCarePage
        audience="learner"
        backHref={"#" + routes.learning.path}
        status={state.careStatus}
        notice={notice}
        onRequest={() => update({ ...state, careStatus: "requested" })}
        records={{ state: { kind: "ready" }, items: supportRecords(state) }}
      />
    );
  }
  if (kind === "studentServices") return <StudentServicesRoute state={state} update={update} notice={notice} />;
  return <SafeguardingRoute state={state} update={update} notice={notice} />;
}
