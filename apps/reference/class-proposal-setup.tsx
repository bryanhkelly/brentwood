import {
  ActionFooter,
  Button,
  Field,
  Grid,
  GuidedSetupShell,
  Input,
  Link,
  Notice,
  RecordFacts,
  Select,
  Stack,
  Typography,
  useFormValidation,
} from "@becomuna/brentwood";
import { educatorCourses, primaryEducatorCourse } from "./curriculum";
import {
  activeAgreement,
  agreementTerms,
  money,
  permitsTuition,
  submitOffering,
  validOffering,
  affiliationAt,
  isPracticeSite,
  practiceSitesIn,
} from "./educator-state";
import { isCurriculumWithdrawn } from "../../src/reference/fixtures/curriculum-state";
import { siteLabel, type PilotState } from "./state";
import { routes } from "./routes";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";

const key = "practice:class-setup:proposal";
const labels = ["Class and curriculum", "Schedule and capacity", "Review proposal"] as const;

export function ClassProposalSetup({
  state,
  update,
  onSubmitted,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  onSubmitted: (id: string) => void;
}) {
  const saved = state.workDrafts[key];
  const title = saved?.title ?? "AI for Small Business";
  const site =
    isPracticeSite(saved?.site) && state.institutions.sites.some((row) => row.id === saved.site)
      ? saved.site
      : "center";
  const courseId = saved?.course ?? primaryEducatorCourse;
  const start = saved?.start ?? "2027-01-09";
  const capacity = saved?.capacity ?? "20";
  const tuition = saved?.tuition ?? "0";
  const course = educatorCourses(state).find((item) => item.id === courseId);
  const terms = activeAgreement(state.practice, site);
  const version = course?.curriculum.published ?? null;
  const eligible =
    !!course &&
    version !== null &&
    course.curriculum.versions.some((item) => item.id === version) &&
    !isCurriculumWithdrawn(course.curriculum, version) &&
    affiliationAt(state.practice, site) === "active";
  const draft = { site, course: courseId, title, start, capacity: Number(capacity), tuition: Number(tuition) } as const;
  const detailsReady = eligible && !!title.trim() && title.trim().length <= 120;
  const ready =
    detailsReady &&
    !!capacity.trim() &&
    !!tuition.trim() &&
    validOffering(draft) &&
    permitsTuition(terms, draft.tuition);
  const startDate = new Date(start + "T12:00:00Z");
  const proposalCheck = useFormValidation([
    ...(!title.trim()
      ? [{ id: "proposal-title", label: "Class title", message: "Enter a class title." }]
      : title.trim().length > 120
        ? [{ id: "proposal-title", label: "Class title", message: "Use 120 characters or fewer." }]
        : []),
    ...(eligible
      ? []
      : [
          {
            id: "proposal-curriculum",
            label: "Curriculum",
            message: "Choose a site with an active faculty relationship and a published curriculum.",
          },
        ]),
    ...(/^20\d\d-\d\d-\d\d$/.test(start) &&
    Number.isFinite(startDate.valueOf()) &&
    startDate.toISOString().slice(0, 10) === start
      ? []
      : [{ id: "proposal-start", label: "First session", message: "Enter a valid date." }]),
    ...(Number.isSafeInteger(Number(capacity)) && capacity.trim() && Number(capacity) >= 1 && Number(capacity) <= 24
      ? []
      : [{ id: "proposal-capacity", label: "Capacity", message: "Enter a whole number from 1 to 24." }]),
    ...(!(Number.isSafeInteger(Number(tuition)) && tuition.trim() && Number(tuition) >= 0 && Number(tuition) <= 10000)
      ? [{ id: "proposal-tuition", label: "Tuition (USD)", message: "Enter a whole dollar amount from 0 to 10,000." }]
      : permitsTuition(terms, draft.tuition)
        ? []
        : [
            {
              id: "proposal-tuition",
              label: "Tuition (USD)",
              message: "Tuition must match the accepted site agreement.",
            },
          ]),
  ]);
  const stepFields = [
    ["proposal-title", "proposal-curriculum"],
    ["proposal-start", "proposal-capacity", "proposal-tuition"],
    [],
  ];
  const currentVersion = String(version);
  const reviewed = saved?.version === currentVersion;
  const step =
    !detailsReady || !reviewed
      ? 0
      : saved?.step === "2" && ready
        ? 2
        : saved?.step === "1" || saved?.step === "2"
          ? 1
          : 0;
  const practiceSiteLabel = (id: string) => siteLabel(state, id);
  function save(fields: Record<string, string>) {
    update({
      ...state,
      workDrafts: writeWorkDraft(state.workDrafts, key, {
        title,
        site,
        course: courseId,
        start,
        capacity,
        tuition,
        ...fields,
      }),
    });
  }
  function submit() {
    if (!course || !ready || !reviewed) return;
    const next = submitOffering(state.practice, course.curriculum, draft);
    if (next === state.practice) return;
    update({ ...state, practice: next, workDrafts: clearWorkDraft(state.workDrafts, key) });
    onSubmitted(next.offerings.at(-1)!.id);
  }
  return (
    <GuidedSetupShell
      title="Propose a class"
      description="Prepare a noncredit class for host-site review."
      steps={labels.map((label, index) => ({
        id: String(index),
        title: label,
        status: index === step ? "current" : index < step ? "complete" : "upcoming",
      }))}
    >
      <Stack gap="relaxed">
        <Typography as="h3" variant="section">
          {labels[step]}
        </Typography>
        {step === 0 && (
          <Stack>
            <Grid columns={2}>
              <Field label="Class title" required error={proposalCheck.error("proposal-title")}>
                <Input
                  id="proposal-title"
                  maxLength={120}
                  value={title}
                  onChange={(event) => save({ title: event.target.value })}
                />
              </Field>
              <Field label="Host site" required>
                <Select value={site} onChange={(event) => save({ site: event.target.value, step: "0", version: "" })}>
                  {practiceSitesIn(state.institutions).map((id) => (
                    <option key={id} value={id}>
                      {practiceSiteLabel(id)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Curriculum" required error={proposalCheck.error("proposal-curriculum")}>
                <Select
                  id="proposal-curriculum"
                  value={courseId}
                  onChange={(event) => save({ course: event.target.value, step: "0", version: "" })}
                >
                  {educatorCourses(state).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} ·{" "}
                      {item.curriculum.published === null ? "Draft" : "Version " + item.curriculum.published}
                    </option>
                  ))}
                </Select>
              </Field>
            </Grid>
            {!eligible && (
              <Notice tone="attention">
                An active faculty relationship and eligible published curriculum are required.
              </Notice>
            )}
            <Link href={"#" + routes.affiliations.path}>Review faculty affiliation</Link>
            <Link href={"#" + routes.educatorCurriculum.path}>Review curriculum</Link>
          </Stack>
        )}
        {step === 1 && (
          <Stack>
            <Grid columns={2}>
              <Field label="First session" required error={proposalCheck.error("proposal-start")}>
                <Input
                  id="proposal-start"
                  type="date"
                  value={start}
                  onChange={(event) => save({ start: event.target.value })}
                />
              </Field>
              <Field label="Capacity" required error={proposalCheck.error("proposal-capacity")}>
                <Input
                  id="proposal-capacity"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={24}
                  value={capacity}
                  onChange={(event) => save({ capacity: event.target.value })}
                />
              </Field>
              <Field label="Tuition (USD)" required error={proposalCheck.error("proposal-tuition")}>
                <Input
                  id="proposal-tuition"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={10000}
                  value={tuition}
                  onChange={(event) => save({ tuition: event.target.value })}
                />
              </Field>
            </Grid>
            <RecordFacts
              items={[
                { label: "Delivery", value: "Four weekly sessions · In person" },
                {
                  label: "Accepted commercial terms",
                  value: terms ? agreementTerms(terms) : "Free community classes only",
                },
                {
                  label: "Estimated gross at capacity",
                  value: money(Math.max(0, Number(capacity) * Number(tuition) * 100) || 0),
                },
              ]}
            />
            <Link href={"#" + routes.educatorAgreements.path}>Review agreements</Link>
          </Stack>
        )}
        {step === 2 && (
          <Stack>
            <RecordFacts
              items={[
                { label: "Class", value: title },
                { label: "Host site", value: practiceSiteLabel(site) },
                { label: "Curriculum", value: (course?.title ?? "") + " · Version " + version },
                { label: "First session", value: start },
                { label: "Capacity", value: capacity },
                { label: "Tuition", value: money(Number(tuition) * 100) },
                { label: "Commercial terms", value: terms ? agreementTerms(terms) : "Free community classes only" },
              ]}
            />
            <Notice>
              Submitting creates a proposal for host-site approval. It does not publish the class or open registration.
            </Notice>
          </Stack>
        )}
        <ActionFooter
          layout="step"
          leading={
            step > 0 && (
              <Button variant="outline" onClick={() => save({ step: String(step - 1) })}>
                Back
              </Button>
            )
          }
        >
          {saved && (
            <Button
              variant="outline"
              onClick={() => update({ ...state, workDrafts: clearWorkDraft(state.workDrafts, key) })}
            >
              Discard draft
            </Button>
          )}
          <Button
            onClick={() => {
              if (!proposalCheck.check(...stepFields[step])) return;
              if (step === 2) submit();
              else save({ step: String(step + 1), version: currentVersion });
            }}
          >
            {step === 2 ? "Submit class proposal" : "Continue"}
          </Button>
        </ActionFooter>
        <Typography as="p" tone="muted" variant="caption">
          Your draft is saved in this browser as you work.
        </Typography>
      </Stack>
    </GuidedSetupShell>
  );
}
