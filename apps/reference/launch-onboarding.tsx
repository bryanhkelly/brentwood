import { useState } from "react";
import {
  ActionDialog,
  ActionFooter,
  Button,
  GuidedSetupShell,
  RecordFacts,
  Field,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  SelectionCard,
  Stack,
  StatusBadge,
  Textarea,
  Typography,
  Inline,
} from "@becomuna/brentwood";
import {
  saveAudienceDraft,
  launchAudiences,
  launchAudienceEvidence,
  audienceEvidenceComplete,
  normalizeAudienceEvidence,
  reviewAudienceDraft,
  submitAudienceDraft,
  type LaunchAudience,
  type LaunchAudienceDrafts,
} from "../../src/reference/fixtures/site-launch-state";
import { accountSectionPath, routes } from "./routes";

const steps = ["Details", "Requirements", "Review"] as const;

const audiences = {
  family: {
    title: "Family onboarding",
    detailLabel: "Student application preparation",
    detail: "Record fictional application notes and document requirements for the reference household.",
    check: "Review application and required documents",
    submit: "Submit family preparation",
    next: [
      { label: "Open family overview", path: routes.family.path },
      { label: "Open existing class registration", path: routes.registration.path },
    ],
  },
  student: {
    title: "Student onboarding",
    detailLabel: "Learning goals and course choices",
    detail:
      "Record your fictional learning goals. Actual course registration and account profile changes remain separate.",
    check: "Review profile and approved course choices",
    submit: "Submit learning preparation",
    next: [
      { label: "Open my profile", path: accountSectionPath("profile") },
      { label: "Open my classes", path: routes.learning.path },
    ],
  },
  staff: {
    title: "Staff onboarding",
    detailLabel: "Qualifications and preparation notes",
    detail: "Record fictional preparation notes, not actual background clearance or qualification evidence.",
    check: "Review role responsibilities and qualification requirements",
    submit: "Submit staff preparation",
    next: [
      { label: "Open my profile", path: accountSectionPath("profile") },
      { label: "Open teaching workspace", path: routes.teaching.path },
    ],
  },
} as const;

export function LaunchOnboarding({
  audience,
  drafts,
  update,
}: {
  audience: LaunchAudience;
  drafts: LaunchAudienceDrafts;
  update: (next: LaunchAudienceDrafts) => void;
}) {
  const config = audiences[audience];
  const saved = drafts[audience];
  const [detail, setDetail] = useState(saved?.detail ?? "");
  const [requirements, setRequirements] = useState(saved?.requirements ?? false);
  const [confirm, setConfirm] = useState(false);
  const [step, setStep] = useState(() =>
    saved?.review?.decision === "returned" || !saved?.detail.trim()
      ? 0
      : saved.requirements && audienceEvidenceComplete(audience, saved.evidence)
        ? 2
        : 1,
  );
  const [evidence, setEvidence] = useState<string[]>(saved?.evidence ?? []);
  const dirty =
    detail.trim() !== (saved?.detail ?? "") ||
    requirements !== (saved?.requirements ?? false) ||
    JSON.stringify(normalizeAudienceEvidence(audience, evidence)) !== JSON.stringify(saved?.evidence ?? []);
  const submitted = !!saved && saved.submittedRevision === saved.revision;
  const ready = !!detail.trim() && requirements && audienceEvidenceComplete(audience, evidence);
  function saveDraft() {
    if (dirty) update(saveAudienceDraft(drafts, audience, detail, requirements, evidence));
  }
  function advance() {
    if (step === 0 && !detail.trim()) return;
    if (step === 1 && !ready) return;
    saveDraft();
    setStep((current) => Math.min(2, current + 1));
  }
  return (
    <PageFrame width="reading" aria-labelledby="audience-launch-title">
      <PageHeader
        titleId="audience-launch-title"
        title={config.title}
        eyebrow="Guided onboarding"
        subtitle={config.detail}
      />
      <Stack gap="relaxed">
        <Notice>
          Demo preparation only. A draft or submitted preparation record does not grant access, approve qualifications
          or enroll a learner.
        </Notice>
        <Stack>
          <StatusBadge tone={saved?.review?.decision === "returned" ? "attention" : submitted ? "success" : "neutral"}>
            {saved?.review?.decision === "accepted"
              ? "Preparation accepted"
              : saved?.review?.decision === "returned"
                ? "Changes requested"
                : submitted
                  ? "Preparation submitted"
                  : saved
                    ? "Private draft saved"
                    : "Not started"}
          </StatusBadge>
          {saved?.review && <Notice>{saved.review.note}</Notice>}
        </Stack>
        <GuidedSetupShell
          title={config.title}
          showHeader={false}
          steps={steps.map((title, index) => ({
            id: String(index),
            title,
            status: index === step ? "current" : index < step ? "complete" : "upcoming",
          }))}
        >
          <Stack gap="relaxed">
            <Typography as="h2" variant="section">
              {steps[step]}
            </Typography>
            {step === 0 && (
              <Field label={config.detailLabel}>
                <Textarea
                  rows={5}
                  maxLength={1000}
                  value={detail}
                  onChange={(event) => setDetail(event.target.value)}
                />
              </Field>
            )}
            {step === 1 && (
              <Stack>
                <Panel
                  title={audience === "student" ? "Profile and course request" : "Fictional supporting evidence"}
                  description="Select the reference sample records only. No real documents or personal data are uploaded."
                >
                  <Stack gap="compact">
                    {launchAudienceEvidence[audience].map((item) => (
                      <SelectionCard
                        key={item.id}
                        kind="checkbox"
                        title={item.label}
                        checked={evidence.includes(item.id)}
                        onChange={(checked) =>
                          setEvidence((previous) =>
                            checked ? [...previous, item.id] : previous.filter((id) => id !== item.id),
                          )
                        }
                      />
                    ))}
                  </Stack>
                </Panel>
                <SelectionCard kind="checkbox" title={config.check} checked={requirements} onChange={setRequirements} />
              </Stack>
            )}
            {step === 2 && (
              <RecordFacts
                items={[
                  { label: config.detailLabel, value: detail },
                  { label: "Requirements", value: requirements ? "Reviewed" : "Not reviewed" },
                  {
                    label: "Supporting evidence",
                    value: launchAudienceEvidence[audience]
                      .filter((item) => evidence.includes(item.id))
                      .map((item) => item.label)
                      .join(" · "),
                  },
                ]}
              />
            )}
            <ActionFooter layout="step">
              {step > 0 && (
                <Button variant="outline" onClick={() => setStep((current) => current - 1)}>
                  Back
                </Button>
              )}
              <Button variant="outline" disabled={!dirty} onClick={saveDraft}>
                Save private draft
              </Button>
              {step < 2 ? (
                <Button disabled={step === 0 ? !detail.trim() : !ready} onClick={advance}>
                  Continue
                </Button>
              ) : (
                <Button disabled={dirty || !ready || submitted} onClick={() => setConfirm(true)}>
                  {config.submit}
                </Button>
              )}
            </ActionFooter>
          </Stack>
        </GuidedSetupShell>
        <Panel title="What's next" description="Continue in the existing role-specific workspace.">
          <Stack>
            {config.next.map((item) => (
              <Link key={item.path} href={"#" + item.path}>
                {item.label}
              </Link>
            ))}
          </Stack>
        </Panel>
      </Stack>
      <ActionDialog
        open={confirm}
        title={config.submit}
        description="Submit the saved fictional preparation revision, without creating an approval or registration."
        confirmLabel="Confirm submission"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          update(submitAudienceDraft(drafts, audience));
          setConfirm(false);
        }}
      />
    </PageFrame>
  );
}

export function LaunchAudienceReview({
  drafts,
  update,
  include = launchAudiences,
}: {
  drafts: LaunchAudienceDrafts;
  update: (next: LaunchAudienceDrafts) => void;
  include?: readonly LaunchAudience[];
}) {
  const [notes, setNotes] = useState<Partial<Record<LaunchAudience, string>>>({});
  const submitted = include.filter((audience) => {
    const record = drafts[audience];
    return (
      record && record.submittedRevision === record.revision && audienceEvidenceComplete(audience, record.evidence)
    );
  });
  return (
    <Panel
      title="Audience preparation review"
      description="Review submitted fictional evidence only. Drafts remain separate from the site review."
    >
      <Stack gap="relaxed">
        {!submitted.length && (
          <Typography as="p" tone="muted">
            No submitted evidence packages to review.
          </Typography>
        )}
        {submitted.map((audience) => {
          const record = drafts[audience]!;
          return (
            <Panel key={audience} title={audiences[audience].title}>
              <Stack gap="compact">
                <StatusBadge tone={record.review?.decision === "accepted" ? "success" : "attention"}>
                  {record.review?.decision === "accepted"
                    ? "Accepted preparation"
                    : record.review?.decision === "returned"
                      ? "Changes requested"
                      : "Awaiting review"}
                </StatusBadge>
                <Typography as="p">{record.detail}</Typography>
                {launchAudienceEvidence[audience].map((item) => (
                  <Typography key={item.id} as="p" variant="caption">
                    {item.label}
                  </Typography>
                ))}
                {record.review ? (
                  <Typography as="p">{record.review.note}</Typography>
                ) : (
                  <>
                    <Field label={audiences[audience].title + " review note"} required>
                      <Textarea
                        rows={3}
                        maxLength={1000}
                        value={notes[audience] ?? ""}
                        onChange={(event) => setNotes({ ...notes, [audience]: event.target.value })}
                      />
                    </Field>
                    <Inline>
                      <Button
                        disabled={!notes[audience]?.trim()}
                        onClick={() => update(reviewAudienceDraft(drafts, audience, "accepted", notes[audience]!))}
                      >
                        Accept {audience} preparation
                      </Button>
                      <Button
                        variant="outline"
                        disabled={!notes[audience]?.trim()}
                        onClick={() => update(reviewAudienceDraft(drafts, audience, "returned", notes[audience]!))}
                      >
                        Return {audience} preparation
                      </Button>
                    </Inline>
                  </>
                )}
              </Stack>
            </Panel>
          );
        })}
      </Stack>
    </Panel>
  );
}
