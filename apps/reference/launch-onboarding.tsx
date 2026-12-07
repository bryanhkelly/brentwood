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
} from "@becomuna/brentwood";
import {
  saveAudienceDraft,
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
  const dirty = detail.trim() !== (saved?.detail ?? "") || requirements !== (saved?.requirements ?? false);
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
            <StatusBadge tone={submitted ? "success" : "neutral"}>
              {submitted ? "Preparation submitted" : saved ? "Private draft saved" : "Not started"}
            </StatusBadge>
            <Field label={config.detailLabel}>
              <Textarea rows={5} maxLength={1000} value={detail} onChange={(event) => setDetail(event.target.value)} />
            </Field>
            <SelectionCard kind="checkbox" title={config.check} checked={requirements} onChange={setRequirements} />
            <Button disabled={!dirty} onClick={() => update(saveAudienceDraft(drafts, audience, detail, requirements))}>
              Save private draft
            </Button>
            <Button
              variant="outline"
              disabled={dirty || !saved?.detail.trim() || !saved.requirements || submitted}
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
