import { useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { DirectoryTable } from "./directory-table";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { RecordFacts } from "./record-layout";
import { Panel, StatusBadge } from "./workspace-panel";
import { useFormValidation } from "./form";

export type CompletionDecision = {
  id: number;
  outcome: "completed" | "voided";
  reason: string;
  evidence: readonly string[];
};
export type CompletionAward = {
  id: number;
  decisionId: number;
  versionId?: string;
  definitionId?: string;
  title?: string;
  kind?: "completion_certificate" | "digital_badge";
  priorIssuanceId?: number;
  revocationReason?: string;
};
export type CompletionCorrection = { decisionId: number; reason: string; approved: boolean };

export type CompletionPageProps = PageFrameOptions & {
  learner: string;
  offering: string;
  registration: string;
  evidence: readonly { id: string; title: string; complete: boolean }[];
  decisions: readonly CompletionDecision[];
  awards: readonly CompletionAward[];
  correction: CompletionCorrection | null;
  canConfirm: boolean;
  canIssue: boolean;
  onConfirm: () => void;
  onIssue: () => void;
  onRequestCorrection: (reason: string) => void;
  onApproveCorrection: () => void;
  onApplyCorrection: () => void;
  onOpenWallet: () => void;
  credentialControls?: ReactNode;
};

/** Controlled outcome presentation; eligibility, evidence and decisions are caller-owned. */
export function CompletionPage({
  learner,
  offering,
  registration,
  evidence,
  decisions,
  awards,
  correction,
  canConfirm,
  canIssue,
  onConfirm,
  onIssue,
  onRequestCorrection,
  onApproveCorrection,
  onApplyCorrection,
  onOpenWallet,
  credentialControls,
  frameId,
}: CompletionPageProps) {
  const titleId = useId();
  const [reason, setReason] = useState("");
  const correctionId = useId();
  const correctionCheck = useFormValidation(
    reason.trim().length < 10
      ? [
          {
            id: correctionId,
            label: "Correction reason",
            message: "Use at least ten characters to explain why the decision must be voided.",
          },
        ]
      : [],
  );
  const current = decisions.at(-1);
  const complete = evidence.length > 0 && evidence.every((item) => item.complete);
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Completion and credentials"
        subtitle="Review original participation evidence, record decisions and issue separate achievements."
        actions={
          <Button variant="outline" onClick={onOpenWallet}>
            Learner credentials
          </Button>
        }
      />
      <Stack gap="relaxed">
        <Panel title="Registration">
          <RecordFacts
            items={[
              { label: "Learner", value: learner },
              { label: "Learning offering", value: offering },
              { label: "Registration", value: registration },
              { label: "Participation", value: "Noncredit" },
              { label: "Current decision", value: current?.outcome ?? "Not decided" },
            ]}
          />
        </Panel>
        {credentialControls}
        <Grid columns={2} gap="relaxed">
          <Panel title="Completion evidence">
            <Stack>
              <RecordFacts
                items={evidence.map((item) => ({
                  label: item.title,
                  value: item.complete ? "Completed" : "Not completed",
                }))}
              />
              <Notice>
                {complete ? "Required activity evidence is complete." : "Required activity evidence is incomplete."}
              </Notice>
              <Button disabled={!canConfirm} onClick={onConfirm}>
                Confirm noncredit completion
              </Button>
            </Stack>
          </Panel>
          <Panel title="Achievement issuance">
            <Stack>
              <Notice>Completion confirmation alone does not issue an achievement or academic credit.</Notice>
              <Button disabled={!canIssue} onClick={onIssue}>
                Issue completion achievement
              </Button>
              <DirectoryTable
                label="Achievement issuance history"
                caption="Original issuance and current validity"
                rows={awards}
                rowKey={(row) => String(row.id)}
                columns={[
                  { id: "id", title: "Award", render: (row) => (row.title ?? "Achievement") + " " + row.id },
                  { id: "decision", title: "Decision", render: (row) => String(row.decisionId) },
                  {
                    id: "validity",
                    title: "Validity",
                    render: (row) => {
                      const replaced = awards.some((award) => award.priorIssuanceId === row.id);
                      const valid =
                        !replaced &&
                        !row.revocationReason &&
                        complete &&
                        current?.id === row.decisionId &&
                        current.outcome === "completed";
                      return (
                        <StatusBadge tone={valid ? "success" : "attention"}>
                          {replaced
                            ? "Superseded"
                            : row.revocationReason
                              ? "Revoked"
                              : valid
                                ? "Currently valid"
                                : "Superseded"}
                        </StatusBadge>
                      );
                    },
                  },
                ]}
              />
            </Stack>
          </Panel>
        </Grid>
        <Panel title="Decision history">
          <DirectoryTable
            label="Completion decision history"
            caption="Append-only reference decisions"
            rows={decisions}
            rowKey={(row) => String(row.id)}
            columns={[
              { id: "id", title: "Decision", render: (row) => String(row.id) },
              { id: "outcome", title: "Outcome", render: (row) => row.outcome },
              { id: "reason", title: "Reason", render: (row) => row.reason },
              { id: "evidence", title: "Evidence items", render: (row) => String(row.evidence.length) },
            ]}
          />
        </Panel>
        <Panel title="Evidence-backed correction">
          <Stack>
            <Notice>Example independent review only. This does not grant production correction authority.</Notice>
            <Field
              label="Correction reason"
              required
              description="At least ten characters documenting why the decision must be voided."
              error={correctionCheck.error(correctionId)}
            >
              <Textarea
                id={correctionId}
                value={correction?.reason ?? reason}
                disabled={!!correction}
                maxLength={1000}
                rows={3}
                onChange={(event) => setReason(event.target.value)}
              />
            </Field>
            <Inline>
              <Button
                variant="outline"
                disabled={current?.outcome !== "completed" || !!correction}
                onClick={() => correctionCheck.check() && onRequestCorrection(reason)}
              >
                Request evidence review
              </Button>
              <Button variant="outline" disabled={!correction || correction.approved} onClick={onApproveCorrection}>
                Simulate independent approval
              </Button>
              <Button
                disabled={!correction?.approved}
                onClick={() => {
                  onApplyCorrection();
                  setReason("");
                }}
              >
                Record correction
              </Button>
            </Inline>
            {correction && (
              <Notice>{correction.approved ? "Example approval recorded." : "Awaiting example review."}</Notice>
            )}
          </Stack>
        </Panel>
      </Stack>
    </PageFrame>
  );
}
