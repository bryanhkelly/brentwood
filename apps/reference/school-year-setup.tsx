import {
  ActionFooter,
  Button,
  Field,
  Grid,
  GuidedSetupShell,
  Input,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  RecordFacts,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import { defaultSchoolYear, restoreSchoolYear, schoolDateLabel } from "./school-year-state";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import type { PilotState } from "./state";
import { routes } from "./routes";

const key = "siteHome:school-year-setup:community";
const labels = ["Academic year", "Calendar dates", "Review"] as const;

export function SchoolYearSetup({
  state,
  update,
  go,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const saved = state.workDrafts[key];
  const existing = state.schoolYearPlan ?? defaultSchoolYear;
  const year = saved?.year ?? existing.year;
  const firstDay = saved?.firstDay ?? existing.firstDay;
  const lastDay = saved?.lastDay ?? existing.lastDay;
  const named = !!year.trim() && year.trim().length <= 60;
  const plan = restoreSchoolYear({ year, firstDay, lastDay });
  const step = !named ? 0 : saved?.step === "2" && plan ? 2 : saved?.step === "1" || saved?.step === "2" ? 1 : 0;
  function save(fields: Record<string, string>) {
    update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, key, { year, firstDay, lastDay, ...fields }) });
  }
  function finish() {
    if (!plan) return;
    update({
      ...state,
      schoolYearConfirmed: true,
      schoolYearPlan: plan,
      workDrafts: clearWorkDraft(state.workDrafts, key),
    });
    go(routes.schoolYears.path);
  }
  return (
    <PageFrame width="reading">
      <PageHeader
        title={state.schoolYearConfirmed ? "Edit academic year dates" : "Set up academic year"}
        subtitle="Community Learning Center · Academic operations"
      />
      <Stack gap="relaxed">
        <Notice>
          Confirm the academic planning window. Existing class schedules, attendance records and calendar events are not
          changed by this setup.
        </Notice>
        <GuidedSetupShell
          title="Academic year setup"
          showHeader={false}
          steps={labels.map((title, index) => ({
            id: String(index),
            title,
            status: index === step ? "current" : index < step ? "complete" : "upcoming",
          }))}
        >
          <Stack gap="relaxed">
            <Typography as="h2" variant="section">
              {labels[step]}
            </Typography>
            {step === 0 && (
              <Field label="Academic year name" required>
                <Input value={year} maxLength={60} onChange={(event) => save({ year: event.target.value })} />
              </Field>
            )}
            {step === 1 && (
              <Stack>
                <Grid columns={2}>
                  <Field label="First instructional day" required>
                    <Input type="date" value={firstDay} onChange={(event) => save({ firstDay: event.target.value })} />
                  </Field>
                  <Field label="Last instructional day" required>
                    <Input type="date" value={lastDay} onChange={(event) => save({ lastDay: event.target.value })} />
                  </Field>
                </Grid>
                {!plan && (
                  <Notice tone="attention">Enter valid dates, with the last instructional day after the first.</Notice>
                )}
              </Stack>
            )}
            {step === 2 && plan && (
              <RecordFacts
                items={[
                  { label: "Academic year", value: plan.year },
                  { label: "First instructional day", value: schoolDateLabel(plan.firstDay) },
                  { label: "Last instructional day", value: schoolDateLabel(plan.lastDay) },
                ]}
              />
            )}
            <ActionFooter
              layout="step"
              leading={
                <Button
                  variant="outline"
                  onClick={() => (step === 0 ? go(routes.schoolYears.path) : save({ step: String(step - 1) }))}
                >
                  {step === 0 ? "Save and exit" : "Back"}
                </Button>
              }
            >
              {saved && (
                <Button
                  variant="outline"
                  onClick={() => {
                    update({ ...state, workDrafts: clearWorkDraft(state.workDrafts, key) });
                    go(routes.schoolYears.path);
                  }}
                >
                  Discard draft
                </Button>
              )}
              <Button
                disabled={step === 0 ? !named : !plan}
                onClick={() => (step === 2 ? finish() : save({ step: String(step + 1) }))}
              >
                {step === 2 ? "Confirm academic year" : "Continue"}
              </Button>
            </ActionFooter>
          </Stack>
        </GuidedSetupShell>
        <Link href={"#" + routes.schoolYears.path}>Return to academic operations</Link>
      </Stack>
    </PageFrame>
  );
}
