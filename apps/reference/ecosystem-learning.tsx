import { displayDate } from "./dates.ts";
import { executeObservedCommand } from "./observed-command";
import { useState } from "react";
import { institutionAttribution, offeringProfileBrand } from "./profile-brand";
import {
  EmptyState,
  Field,
  Textarea,
  Button,
  ClassRegistrationPage,
  Inline,
  Link,
  Notice,
  LearnerClassPage,
  RecordAttribution,
  NotFoundPage,
  Questionnaire,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import { completeDemoLesson, demoLessonId, publicLearningSiteHref, demoRegistrationPath } from "./ecosystem-state";
import { programSeatsTaken, referenceOfferings } from "./reference-offerings";
import { demoPortrait } from "../../src/reference/fixtures/example-record-images";
import { publicFacultyHref, publicOfferingRelationships } from "./public-community";
import { classPath, routes } from "./routes";
import { facultyName, type PilotState } from "./state";
import { classSessions, instructionFor, learnerCompletion, programClass } from "./class-instruction-state";
import { GuidedDecision } from "./guided-decision";
import { enrollmentOperations } from "./enrollment-operations";
import { GuardianEnrollmentChange } from "./guardian-enrollment-change";
import { guardianManagedOffering } from "./guardian-change-state";
import { learnerNoteKey, saveLearnerNote } from "./learner-notes-state";
import { intakeFacts, type IntakeKey } from "./intake-records";
import { RecordFacts } from "@becomuna/brentwood";
import { ShareLearning, learningScheduleLabel } from "./learning-discovery";
import type { ReactNode } from "react";

type Props = {
  id: string;
  state: PilotState;
  update: (state: PilotState) => void;
  go: (path: string) => void;
};

export function DemoOfferingRegistration({ id, state, update, go, guardian }: Props & { guardian?: boolean }) {
  const offerings = referenceOfferings(state);
  const offering = offerings.find((item) => item.id === id);
  if (!offering) return <NotFoundPage message="Offering not found." onReturn={() => go(routes.discovery.path)} />;
  const registered = Object.hasOwn(state.ecosystem, id);
  const admission = registered
    ? "Enrolled"
    : offering.admission === "guardian"
      ? state.afterSchoolAdmission === "consented"
        ? "Awaiting registrar review"
        : "Guardian registration and consent required"
      : offering.admission === "application"
        ? state.academicAdmissions[id] === "submitted"
          ? "Awaiting institutional review"
          : "Admission review required"
        : offering.registrationOpen === false
          ? "Registration closed"
          : "Open";
  return (
    <ClassRegistrationPage
      state={{
        kind: "ready",
        data: {
          title: offering.title,
          subtitle: offering.organization + " · " + offering.site,
          status: registered ? { label: "Enrolled", tone: "success" } : { label: admission, tone: "info" },
          availability: [
            { label: "Delivery", value: offering.delivery },
            { label: "Available places", value: String(offering.capacity - Number(registered)) },
            { label: "Admission", value: admission },
          ],
          participant: "Alex Morgan",
          registrationStatus: admission,
          participation: offering.admission === "direct" ? "Free noncredit learning" : "Admission required",
          participationTitle: registered
            ? "Registration confirmed"
            : admission.startsWith("Awaiting")
              ? "Application submitted"
              : undefined,
          commands: registered ? (
            <Stack>
              <Notice tone="success">Registration is confirmed for this offering.</Notice>
              <Button onClick={() => go(guardian ? routes.familyRecords.path : classPath(id))}>
                {guardian ? "View family learning" : "Open my class"}
              </Button>
              {guardian && id === guardianManagedOffering && (
                <GuardianEnrollmentChange
                  state={state}
                  update={update}
                  learner="Alex Morgan"
                  offeringTitle={offering.title}
                />
              )}
            </Stack>
          ) : (
            <Stack>
              {guardian &&
                id === guardianManagedOffering &&
                state.guardianEnrollmentChanges.at(-1)?.status === "completed" && (
                  <Notice>
                    {(state.guardianEnrollmentChanges.at(-1)!.kind === "transfer"
                      ? "Alex Morgan's transfer to " + state.guardianEnrollmentChanges.at(-1)!.destination
                      : "Alex Morgan's withdrawal") +
                      " was completed by the registrar (last day " +
                      displayDate(state.guardianEnrollmentChanges.at(-1)!.lastDay) +
                      "). Completed learning remains in the family record. A new guardian registration is required to re-enroll."}
                  </Notice>
                )}
              {offering.admission === "direct" &&
                (offering.registrationOpen === false ? (
                  <Notice>Registration is closed. Existing registrations are not affected.</Notice>
                ) : (
                  <Button
                    onClick={() => {
                      const result = executeObservedCommand(
                        enrollmentOperations.registerDirect,
                        state.ecosystem,
                        { offeringId: id },
                        { offerings, registeredCount: (offeringId) => programSeatsTaken(state, offeringId) },
                      );
                      if (result.status === "applied") update({ ...state, ecosystem: result.state });
                    }}
                  >
                    Confirm registration
                  </Button>
                ))}
              {offering.admission === "application" && !state.academicAdmissions[id] && (
                <GuidedDecision
                  state={state}
                  update={update}
                  draftKey={"dashboard:registration:" + id}
                  title="Admission application"
                  startLabel="Start admission application"
                  confirmLabel="Submit admission application"
                  facts={[
                    { label: "Applicant", value: "Alex Morgan" },
                    { label: "Program", value: offering.title },
                    { label: "Institution", value: offering.organization },
                  ]}
                  consequence="Submit the application to this institution for review. Submission does not enroll you."
                  apply={(current) =>
                    executeObservedCommand(enrollmentOperations.submitAdmission, current, { offeringId: id }, undefined)
                      .state
                  }
                />
              )}
              {offering.admission === "application" && state.academicAdmissions[id] === "submitted" && (
                <Stack>
                  <Notice tone="info">The institution will review your application before confirming placement.</Notice>
                  <RecordFacts
                    items={intakeFacts(state.intakeRecords, ("dashboard:registration:" + id) as IntakeKey)}
                  />
                </Stack>
              )}
              {offering.admission === "guardian" && state.afterSchoolAdmission === "consented" && (
                <Stack>
                  <Notice tone="info">Guardian consent is recorded. Placement is awaiting registrar review.</Notice>
                  {guardian && (
                    <RecordFacts items={intakeFacts(state.intakeRecords, "family:registration:demo-after-school")} />
                  )}
                </Stack>
              )}
              {offering.admission === "guardian" &&
                state.afterSchoolAdmission === "not-started" &&
                (guardian ? (
                  <GuidedDecision
                    state={state}
                    update={update}
                    draftKey={"family:registration:" + id}
                    title="Guardian registration"
                    startLabel="Review guardian consent"
                    confirmLabel="Give consent and submit application"
                    facts={[
                      { label: "Learner", value: "Alex Morgan" },
                      { label: "Program", value: offering.title },
                      { label: "Provider", value: offering.organization },
                    ]}
                    consequence="Confirm guardian consent and submit this application for registrar review. Consent does not guarantee placement."
                    apply={(current) =>
                      executeObservedCommand(enrollmentOperations.recordGuardianConsent, current, undefined, undefined)
                        .state
                    }
                  />
                ) : (
                  <Button variant="outline" onClick={() => go("/family/registration/demo-after-school")}>
                    Open guardian registration
                  </Button>
                ))}
            </Stack>
          ),
        },
      }}
      actions={
        <Stack>
          <ShareLearning id={id} offering={offering} />
          <Link href={"#" + (guardian ? routes.family.path : routes.discovery.path)}>
            {guardian ? "Return to family" : "Discover programs"}
          </Link>
        </Stack>
      }
    />
  );
}

export function DemoOfferingClass({
  id,
  state,
  update,
  go,
  lessonId,
  focused = false,
  learningActions,
  enrollmentActions,
  nextLearning,
  noteOwner,
  discussions,
  materials,
}: Props & {
  /** Learner workspace whose private notes this page reads and writes. */
  noteOwner: string;
  /**
   * The Class's discussions, built by the caller from the full application state (this page receives a
   * projection of the learner's own placements).
   */
  discussions?: ReactNode;
  /** The Class's pinned curriculum and licensed supplements, built by the caller from the full state. */
  materials?: ReactNode;
  lessonId?: string;
  focused?: boolean;
  learningActions?: ReactNode;
  /** Caller-owned enrollment commands such as withdrawal or transfer. */
  enrollmentActions?: ReactNode;
  nextLearning?: ReactNode;
}) {
  const offerings = referenceOfferings(state);
  const offering = offerings.find((item) => item.id === id);
  const completed = state.ecosystem[id];
  const [initialLesson] = useState(
    () => offering?.lessons.find((lesson) => !completed?.includes(lesson)) ?? offering?.lessons[0] ?? "",
  );
  const selected = lessonId ? offering?.lessons.find((lesson) => demoLessonId(lesson) === lessonId) : initialLesson;
  const [tab, setTab] = useState("overview");
  const [answer, setAnswer] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);
  if (!offering || !completed || !selected) {
    return (
      <NotFoundPage
        message="Enroll in this offering before opening its learning activities."
        onReturn={() => go(demoRegistrationPath(id))}
      />
    );
  }
  const noteKey = learnerNoteKey(
    id,
    offering.experienceProfile === "community-workshop" ? "workshop" : demoLessonId(selected),
  );
  const note = state.learnerNotes[noteOwner]?.[noteKey] ?? "";
  const discussionsTab = discussions ? [{ id: "discussions", label: "Discussions", content: discussions }] : [];
  const notesTab = {
    id: "notes",
    label: "My notes",
    content: (
      <Stack>
        <Field
          label={offering.experienceProfile === "community-workshop" ? "Workshop notes" : "Notes for " + selected}
          description="Private to you. Instructors and staff cannot see these notes."
        >
          <Textarea
            maxLength={4000}
            value={note}
            onChange={(event) =>
              update({
                ...state,
                learnerNotes: saveLearnerNote(state.learnerNotes, noteOwner, noteKey, event.target.value),
              })
            }
          />
        </Field>
        <Typography as="p" variant="caption" tone="muted" role="status">
          {note.trim() ? "Notes saved on this device." : "Notes save automatically on this device."}
        </Typography>
      </Stack>
    ),
  };
  const brand = offeringProfileBrand(offering, state.website);
  const classBrand = {
    imageSrc: brand.imageSrc,
    coverImageSrc: brand.coverImageSrc,
    coverImageFit: brand.coverImageFit,
    brandAccent: brand.brandAccent,
  };
  const instructors = publicOfferingRelationships(id).faculty.map((person) => ({
    id: person.id,
    name: person.name,
    detail: person.role,
    photoSrc: demoPortrait(person.id),
    profileAllowed: true,
    profileHref: publicFacultyHref(person.id),
  }));
  // Program Classes report this learner's own attendance and instructor-confirmed completion, and name the
  // assigned lead instructor when no public faculty relationship exists.
  const programRecord = programClass(state, id);
  const sessions = programRecord ? classSessions(state, id) : [];
  const attendance = instructionFor(state, id).attendance;
  const attended = sessions.filter((session) =>
    ["present", "late"].includes(attendance[session.id]?.[noteOwner] ?? ""),
  ).length;
  const participation = programRecord
    ? [
        {
          label: "Attendance",
          value: sessions.some((session) => attendance[session.id]?.[noteOwner])
            ? attended + " of " + sessions.length + (sessions.length === 1 ? " session attended" : " sessions attended")
            : "Not recorded yet",
        },
        ...(instructionFor(state, id).assessment
          ? [
              {
                label: instructionFor(state, id).assessment!.title,
                value:
                  instructionFor(state, id).scores?.[noteOwner] === undefined
                    ? "Not scored yet"
                    : instructionFor(state, id).scores![noteOwner] +
                      " of " +
                      instructionFor(state, id).assessment!.maxPoints +
                      " points",
              },
            ]
          : []),
        {
          label: "Completion",
          value: learnerCompletion(state, id, noteOwner) ? "Confirmed by your instructor" : "In progress",
        },
      ]
    : [];
  const classInstructors =
    programRecord && !instructors.length
      ? [
          {
            id: programRecord.record.deployment.facultyId,
            name: facultyName(state, programRecord.record.deployment.facultyId),
            detail: "Lead instructor",
            profileAllowed: false,
          },
        ]
      : instructors;
  const workshop = offering.experienceProfile === "community-workshop";
  if (workshop) {
    return (
      <LearnerClassPage
        state={{
          kind: "ready",
          title: offering.title,
          description: offering.description,
          ...classBrand,
          instructors: classInstructors,
          experiencePresentation: "participation",
          headerMetadata: [
            {
              label: "Provided by",
              value: <RecordAttribution {...institutionAttribution(offering.organization)} />,
            },
            { label: "Learning experience", value: "Community workshop" },
            { label: "Delivery", value: offering.delivery },
            {
              label: "Location",
              value: <RecordAttribution name={offering.site} href={publicLearningSiteHref(offering)} />,
            },
            ...participation,
          ],
          session: { title: "Welcome", detail: offering.organization },
          delivery: {
            kind: "in-person",
            title: "Workshop location",
            detail: offering.site,
          },
          activities: [],
          sessionTabId: "overview",
          selectedTab: tab,
          tabs: [
            {
              id: "overview",
              label: "Overview",
              content: (
                <Stack>
                  <Typography as="p">
                    No assignments or grades are required. Attend the sessions that interest you.
                  </Typography>
                  {nextLearning}
                </Stack>
              ),
            },
            {
              id: "schedule",
              label: "Sessions",
              content: (
                <Stack>
                  {offering.lessons.map((session) => (
                    <Typography key={session} as="p">
                      {session}
                    </Typography>
                  ))}
                  <Typography as="p" tone="muted">
                    {learningScheduleLabel(offering)}
                  </Typography>
                </Stack>
              ),
            },
            {
              id: "resources",
              label: "Materials",
              content: materials ?? (
                <EmptyState
                  kind="records"
                  title="No materials shared"
                  description="This workshop has no handouts. Session topics are listed under Sessions."
                />
              ),
            },
            ...discussionsTab,
            notesTab,
          ],
          actions: (
            <Inline justify="end">
              <Button variant="outline" onClick={() => go(routes.discovery.path)}>
                Discover more learning
              </Button>
              {enrollmentActions}
              {learningActions ?? <ShareLearning id={id} offering={offering} />}
            </Inline>
          ),
        }}
        onTabChange={setTab}
      />
    );
  }
  return (
    <LearnerClassPage
      focused={focused}
      state={{
        kind: "ready",
        title: offering.title,
        description: offering.description,
        ...classBrand,
        instructors: classInstructors,
        headerMetadata: [
          {
            label: "Provided by",
            value: <RecordAttribution {...institutionAttribution(offering.organization)} />,
          },
          { label: "Delivery", value: offering.delivery },
          {
            label: "Location",
            value: <RecordAttribution name={offering.site} href={publicLearningSiteHref(offering)} />,
          },
          ...(offering.curriculumVersion === undefined
            ? []
            : [{ label: "Curriculum", value: "Version " + offering.curriculumVersion }]),
          ...participation,
        ],
        actions: enrollmentActions ? (
          <Inline justify="end">
            {enrollmentActions}
            {learningActions ?? <ShareLearning id={id} offering={offering} />}
          </Inline>
        ) : (
          (learningActions ?? <ShareLearning id={id} offering={offering} />)
        ),
        session: { title: selected, detail: offering.organization, description: offering.lessonBodies?.[selected] },
        delivery: {
          kind: "independent",
          title: "Learning activity",
          detail: "Review the learning activity and record your progress.",
          actions: (
            <Button
              disabled={completed.includes(selected)}
              onClick={() =>
                update({ ...state, ecosystem: completeDemoLesson(state.ecosystem, id, selected, offerings) })
              }
            >
              {completed.includes(selected) ? "Activity completed" : "Mark activity complete"}
            </Button>
          ),
        },
        activities: offering.lessons.map((lesson) => ({
          id: demoLessonId(lesson),
          title: lesson,
          detail: "Learning activity",
          state: completed.includes(lesson) ? "complete" : "available",
          openAllowed: true,
        })),
        selectedActivityId: demoLessonId(selected),
        progress: { label: "Class progress", value: completed.length, max: offering.lessons.length },
        sessionTabId: "overview",
        selectedTab: tab,
        tabs: [
          {
            id: "overview",
            label: "Overview",
            content: (
              <Stack>
                <Typography as="p">{offering.description}</Typography>
                {nextLearning}
                {id === "demo-leadership" && selected === "Knowledge review" && (
                  <>
                    <Questionnaire
                      title="Leadership knowledge assessment"
                      experience="assessment"
                      delivery="single-page"
                      questions={[
                        {
                          id: "leadership-community-needs",
                          title: "How should leaders evaluate community learning needs?",
                          required: true,
                          response: {
                            kind: "single-choice",
                            options: [
                              { id: "assume", label: "Assume every community has identical needs" },
                              { id: "listen", label: "Listen to participants and evaluate evidence" },
                            ],
                          },
                        },
                      ]}
                      responses={{ "leadership-community-needs": answer }}
                      onResponseChange={(_, value) => {
                        setAnswer(typeof value === "string" ? value : "");
                        setAssessmentSubmitted(false);
                      }}
                      errors={answer ? {} : { "leadership-community-needs": "Choose an answer before submitting." }}
                      review={attempted || state.leadershipAssessmentPassed}
                      onReviewChange={(next) => {
                        setAttempted(next);
                        if (!next) setAssessmentSubmitted(false);
                      }}
                      submitted={state.leadershipAssessmentPassed}
                      submitLabel="Submit knowledge assessment"
                      onSubmit={() => {
                        setAssessmentSubmitted(true);
                        if (answer === "listen") update({ ...state, leadershipAssessmentPassed: true });
                      }}
                      actions={
                        assessmentSubmitted && !state.leadershipAssessmentPassed ? (
                          <Typography as="p" role="status">
                            Review the material and try again.
                          </Typography>
                        ) : undefined
                      }
                      completion={
                        <Typography as="p" role="status">
                          Knowledge assessment passed.
                        </Typography>
                      }
                    />
                  </>
                )}
                {id === "demo-secondary" && (
                  <Button variant="outline" onClick={() => go(routes.reportCards.path)}>
                    View report cards
                  </Button>
                )}
                {["demo-leadership", "demo-ministry", "network-local"].includes(id) &&
                  completed.length === offering.lessons.length && (
                    <Button variant="outline" onClick={() => go(routes.credentials.path)}>
                      View my credentials
                    </Button>
                  )}
              </Stack>
            ),
          },
          ...discussionsTab,
          notesTab,
        ],
      }}
      onSelectActivity={(lesson) => go(classPath(id, { lesson, tab: "overview" }))}
      onTabChange={setTab}
    />
  );
}
