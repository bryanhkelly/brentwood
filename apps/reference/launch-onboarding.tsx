import { useState } from "react";
import {
  ActionDialog,
  Button,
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
  const [evidence, setEvidence] = useState<string[]>(saved?.evidence ?? []);
  const dirty =
    detail.trim() !== (saved?.detail ?? "") ||
    requirements !== (saved?.requirements ?? false) ||
    JSON.stringify(normalizeAudienceEvidence(audience, evidence)) !== JSON.stringify(saved?.evidence ?? []);
  const submitted = !!saved && saved.submittedRevision === saved.revision;
  return (
    <PageFrame width="wide" aria-labelledby="audience-launch-title">
      <PageHeader
        titleId="audience-launch-title"
        title={config.title}
        eyebrow="Launch Studio"
        subtitle={config.detail}
      />
      <Stack gap="relaxed">
        <Notice>
          Demo preparation only. A draft or submitted preparation record does not grant access, approve qualifications
          or enroll a learner.
        </Notice>
        <Panel title="Welcome and preparation">
          <Stack>
            <StatusBadge
              tone={saved?.review?.decision === "returned" ? "attention" : submitted ? "success" : "neutral"}
            >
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
            <Field label={config.detailLabel}>
              <Textarea rows={5} maxLength={1000} value={detail} onChange={(event) => setDetail(event.target.value)} />
            </Field>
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
            <Button
              disabled={!dirty}
              onClick={() => update(saveAudienceDraft(drafts, audience, detail, requirements, evidence))}
            >
              Save private draft
            </Button>
            <Button
              variant="outline"
              disabled={
                dirty ||
                !saved?.detail.trim() ||
                !saved.requirements ||
                !audienceEvidenceComplete(audience, saved.evidence) ||
                submitted
              }
              onClick={() => setConfirm(true)}
            >
              {config.submit}
            </Button>
          </Stack>
        </Panel>
        <Panel title="What's next" description="Continue in the existing role-specific workspace.">
          <Stack>
            {config.next.map((item) => (
              <Link key={item.path} href={"#" + item.path}>
                {item.label}
              </Link>
            ))}
            <Link href={"#" + routes.launch.path}>Return to school operator Launch Studio</Link>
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
}: {
  drafts: LaunchAudienceDrafts;
  update: (next: LaunchAudienceDrafts) => void;
}) {
  const [notes, setNotes] = useState<Partial<Record<LaunchAudience, string>>>({});
  const submitted = launchAudiences.filter((audience) => {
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
