import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button, Inline, Notice, ProgramStudioPage } from "../index";
import {
  ProgramStudioExample,
  filledProgramAdmission,
  filledProgramCalendar,
  filledProgramPricing,
  filledProgramRules,
  filledProgramWebsite,
  programAcknowledgements,
  programFamilyObligations,
  programJurisdictions,
  programOrganizationObligations,
  programPublishActions,
  programAcademicYears,
  programAdmissions,
  programAdoptedDates,
  programCommitments,
  programAudienceBands,
  programBillingIntervals,
  programCurrencies,
  programFundingSources,
  programPriceModels,
  programRefundPolicies,
  programDateKinds,
  programDeliveryModes,
  programEligibilityKinds,
  programPatterns,
  programSites,
  programTimezones,
  programVerifications,
  programWebsiteClaims,
  programWebsiteFacts,
  programWeekdays,
} from "./fixtures/program-studio-example";

const meta = {
  title: "07 Product pages/Administration/Program Studio",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** A new program from a blueprint: start, who it's for, then what learners earn. */
export const Interactive: Story = {
  render: () => <ProgramStudioExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Program Studio" })).toBeVisible();
    await expect(canvas.getByText("New program")).toBeVisible();
    await expect(canvas.getByRole("list", { name: "Program setup steps" })).toBeVisible();

    // A name is needed before continuing.
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.getAllByText("Name the program.").length).toBeGreaterThan(0);

    await userEvent.click(canvas.getByRole("radio", { name: "After-school enrichment" }));
    await userEvent.type(canvas.getByRole("textbox", { name: /Program name/ }), "Riverbend Explorers");
    await userEvent.type(canvas.getByRole("textbox", { name: /Description/ }), "Hands-on science after school.");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Who it's for" })).toBeVisible());

    // The blueprint's suggestions are filled in and explained.
    await expect(canvas.getByRole("checkbox", { name: /Grades 3–5/ })).toBeChecked();
    await expect(canvas.getAllByText("Suggested by After-school enrichment.").length).toBeGreaterThan(0);

    // A cutoff date is asked for only when age is measured on one.
    await expect(canvas.queryByLabelText(/Cutoff date/)).toBeNull();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Age is measured" }), "cutoff_date");
    await expect(canvas.getByLabelText(/Cutoff date/)).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/Cutoff date/), "2027-09-01");
    await userEvent.click(canvas.getByRole("button", { name: "Save who it's for" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "What learners earn" })).toBeVisible());

    // Saying yes to credit needs at least one kind of credit.
    await userEvent.click(within(canvas.getByRole("group", { name: "Credit" })).getByRole("radio", { name: "Yes" }));
    await userEvent.click(
      within(canvas.getByRole("group", { name: "Certificates" })).getByRole("radio", { name: "No" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save what learners earn" }));
    await expect(canvas.getAllByText("Choose at least one kind of credit.").length).toBeGreaterThan(0);
  },
};

/** Credit details: who awards it and how many units, with messages on the credential's own fields. */
export const IssuersFromList: Story = {
  render: () => <ProgramStudioExample existing initialStep="outcomes" withIssuers />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const credit = canvas.getByRole("group", { name: "Credit" });
    await userEvent.click(within(credit).getByRole("radio", { name: "Yes" }));
    await userEvent.click(within(credit).getByRole("checkbox", { name: "High school credit" }));
    // Not listed yet: the issuer is named in words.
    const issuer = within(credit).getByRole("combobox", { name: /Who awards it/ });
    await expect(issuer).toHaveValue("");
    await expect(within(credit).getByRole("textbox", { name: /Who awards it/ })).toBeVisible();
    // A listed organization needs no name.
    await userEvent.selectOptions(issuer, "org-prairie-hs");
    await expect(within(credit).queryByRole("textbox", { name: /Who awards it/ })).toBeNull();
  },
};

export const Outcomes: Story = {
  render: () => <ProgramStudioExample existing initialStep="outcomes" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Riverbend Explorers")).toBeVisible();
    const credit = canvas.getByRole("group", { name: "Credit" });
    await userEvent.click(within(credit).getByRole("radio", { name: "Yes" }));
    await userEvent.click(within(credit).getByRole("checkbox", { name: "High school credit" }));
    await expect(within(credit).getByRole("textbox", { name: /Who awards it/ })).toBeVisible();
    // A diploma is a certificate offered only with credit.
    const certificate = canvas.getByRole("group", { name: "Certificates" });
    await userEvent.click(within(certificate).getByRole("radio", { name: "Yes" }));
    await expect(within(certificate).getByRole("checkbox", { name: "Diploma" })).toBeVisible();
    await userEvent.click(within(certificate).getByRole("checkbox", { name: "Certificate of completion" }));

    await userEvent.click(canvas.getByRole("button", { name: "Save what learners earn" }));
    await expect(canvas.getByText("Say who awards it.")).toBeVisible();
    await expect(canvas.getByText("Say what learners must complete.")).toBeVisible();

    // Answering no removes credit and the credentials that need it.
    await userEvent.click(within(credit).getByRole("radio", { name: "No" }));
    await expect(within(credit).queryByRole("checkbox", { name: "High school credit" })).toBeNull();
    await expect(within(certificate).queryByRole("checkbox", { name: "Diploma" })).toBeNull();
  },
};

/** Rules, empty: attendance is required, and each further condition needs a kind, a description and a check. */
export const Rules: Story = {
  render: () => <ProgramStudioExample existing initialStep="rules" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Rules" })).toBeVisible();
    await expect(canvas.getByText(/staff screening for programs with minors, are listed at Review/)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Save rules" }));
    await expect(canvas.getAllByText("Choose how attendance is taken.").length).toBeGreaterThan(0);

    await userEvent.click(canvas.getByRole("radio", { name: "Each session" }));
    const enroll = canvas.getByRole("group", { name: "Who else may enroll" });
    await userEvent.click(within(enroll).getByRole("button", { name: "Add a condition" }));
    const condition = within(enroll).getByRole("group", { name: "Condition 1" });
    await userEvent.click(canvas.getByRole("button", { name: "Save rules" }));
    await expect(within(condition).getByText("Choose a kind.")).toBeVisible();
    await expect(within(condition).getByText("Describe the condition.")).toBeVisible();

    await userEvent.selectOptions(within(condition).getByRole("combobox", { name: /Kind/ }), "residency");
    await userEvent.type(within(condition).getByRole("textbox", { name: /Condition/ }), "Lives in the district.");
    await userEvent.selectOptions(within(condition).getByRole("combobox", { name: /How it's checked/ }), "document");
    await userEvent.click(canvas.getByRole("button", { name: "Save rules" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Calendar" })).toBeVisible());
  },
};

/** Rules answered, with two further enrollment conditions; at most ten conditions may be added. */
export const RulesFilled: Story = {
  render: () => <ProgramStudioExample existing initialStep="rules" initialRules={filledProgramRules} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Daily sign-in and sign-out" })).toBeChecked();
    await expect(canvas.getByRole("textbox", { name: /Minimum attendance/ })).toHaveValue("80");
    await expect(canvas.getByRole("checkbox", { name: /Curriculum must be approved/ })).toBeChecked();
    const enroll = canvas.getByRole("group", { name: "Who else may enroll" });
    await expect(within(enroll).getByRole("group", { name: "Condition 2" })).toBeVisible();

    await userEvent.click(within(enroll).getByRole("button", { name: "Remove condition 1" }));
    await expect(within(enroll).queryByRole("group", { name: "Condition 2" })).toBeNull();
    await expect(within(enroll).getByRole("textbox", { name: /Condition/ })).toHaveValue(
      "Finished Riverbend Explorers: First Steps.",
    );

    const add = within(enroll).getByRole("button", { name: "Add a condition" });
    for (let count = 1; count < 10; count += 1) await userEvent.click(add);
    await expect(within(enroll).getByRole("group", { name: "Condition 10" })).toBeVisible();
    await expect(add).toBeDisabled();
  },
};

const rulesSteps = [
  { id: "start", title: "Start from", status: "complete" },
  { id: "audience", title: "Who it's for", status: "complete" },
  { id: "outcomes", title: "What learners earn", status: "complete" },
  { id: "rules", title: "Rules", status: "current" },
] as const;

/** A failed save: messages on the fields and on one condition's own fields. */
export const RulesErrors: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={rulesSteps}
      onStepChange={() => undefined}
      step={{
        kind: "rules",
        eligibilityKinds: programEligibilityKinds,
        verifications: programVerifications,
        eligibilityErrors: { 1: { kind: "Choose a kind.", verification: "Choose how it's checked." } },
        form: {
          draft: {
            ...filledProgramRules,
            minimumAttendancePercent: "120",
            eligibility: [
              filledProgramRules.eligibility[0]!,
              { kind: "", description: "Finished First Steps.", verification: "" },
            ],
          },
          onDraftChange: () => undefined,
          serverErrors: {
            minimumAttendancePercent: "Enter a whole number from 1 to 100.",
            eligibility: "Some conditions need more details.",
          },
          command: { kind: "failed", detail: "The rules couldn't be saved. Check the highlighted answers." },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/The rules couldn't be saved/)).toBeVisible();
    await expect(canvas.getByText("Enter a whole number from 1 to 100.")).toBeVisible();
    await expect(canvas.getByText("Some conditions need more details.")).toBeVisible();
    const second = canvas.getByRole("group", { name: "Condition 2" });
    await expect(within(second).getByText("Choose a kind.")).toBeVisible();
    await expect(within(second).getByText("Choose how it's checked.")).toBeVisible();
    await expect(within(canvas.getByRole("group", { name: "Condition 1" })).queryByText("Choose a kind.")).toBeNull();
  },
};

/** Answers an organization's blueprint fixed can't be changed, and the page says why. */
export const RulesLocked: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Workforce Ready"
      steps={rulesSteps}
      onStepChange={() => undefined}
      step={{
        kind: "rules",
        eligibilityKinds: programEligibilityKinds,
        verifications: programVerifications,
        rules: {
          attendanceStyle: { kind: "locked", source: "Adult workforce training" },
          eligibility: { kind: "locked", source: "Adult workforce training" },
          minimumAttendancePercent: { kind: "defaulted", source: "Adult workforce training" },
        },
        form: {
          draft: { ...filledProgramRules, attendanceStyle: "per_session" },
          onDraftChange: () => undefined,
          command: { kind: "idle" },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Set by Adult workforce training; it can't be changed here.").length).toBe(2);
    await expect(canvas.getByText("Suggested by Adult workforce training.")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Daily sign-in and sign-out" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Add a condition" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Remove condition 1" })).toBeDisabled();
    await expect(canvas.getByRole("textbox", { name: /Minimum attendance/ })).toBeEnabled();
  },
};

/** A published version's rules are read only. */
export const RulesPublished: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={rulesSteps}
      onStepChange={() => undefined}
      step={{
        kind: "rules",
        eligibilityKinds: [],
        verifications: [],
        locked: "This version is published. Start a new version to change its rules.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Start a new version to change its rules/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Save rules" })).toBeNull();
  },
};

const calendarOptions = {
  academicYears: programAcademicYears,
  dateKinds: programDateKinds,
  patterns: programPatterns,
  weekdays: programWeekdays,
  deliveryModes: programDeliveryModes,
  sites: programSites,
  timezones: programTimezones,
} as const;

const calendarSteps = [
  { id: "start", title: "Start from", status: "complete" },
  { id: "audience", title: "Who it's for", status: "complete" },
  { id: "outcomes", title: "What learners earn", status: "complete" },
  { id: "rules", title: "Rules", status: "complete" },
  { id: "calendar", title: "Calendar", status: "current" },
] as const;

/** Calendar, empty: dates, how learners meet and where; the answers asked for follow the choices. */
export const Calendar: Story = {
  render: () => <ProgramStudioExample existing initialStep="calendar" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Calendar" })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Save calendar" }));
    await expect(canvas.getAllByText("Choose the start date.").length).toBeGreaterThan(0);
    await expect(canvas.getAllByText("Choose how often learners meet.").length).toBeGreaterThan(0);

    // An ongoing program has a review date instead of an end date.
    const dates = canvas.getByRole("group", { name: "Dates" });
    await userEvent.type(within(dates).getByLabelText(/Starts on/), "2027-09-07");
    await userEvent.click(within(dates).getByRole("checkbox", { name: "Runs without an end date" }));
    await expect(within(dates).queryByLabelText(/Ends on/)).toBeNull();
    await expect(within(dates).getByText(/Ongoing programs are reviewed each year/)).toBeVisible();
    await userEvent.type(within(dates).getByLabelText(/Review by/), "2028-06-30");

    // Following an academic year asks which one and shows its terms.
    await userEvent.click(canvas.getByRole("radio", { name: "Follow an academic year" }));
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Academic year/ }), "ay-2027");
    await expect(canvas.getByText("Thanksgiving break")).toBeVisible();

    // A date the program adds needs a kind, a name and a start.
    const keyDates = canvas.getByRole("group", { name: "Terms, closures and key dates" });
    await userEvent.click(within(keyDates).getByRole("button", { name: "Add a date" }));
    const date = within(keyDates).getByRole("group", { name: "Date 1" });
    await userEvent.click(canvas.getByRole("button", { name: "Save calendar" }));
    await expect(within(date).getByText("Name the date.")).toBeVisible();
    await userEvent.selectOptions(within(date).getByRole("combobox", { name: /Kind/ }), "key_date");
    await userEvent.type(within(date).getByRole("textbox", { name: /Name/ }), "Family science night");
    await userEvent.type(within(date).getByLabelText(/Starts on/), "2027-10-14");

    // Weekly asks for days; self-paced asks for no times.
    const meet = canvas.getByRole("group", { name: "When learners meet" });
    await userEvent.selectOptions(within(meet).getByRole("combobox", { name: /Pattern/ }), "self_paced");
    await expect(within(meet).queryByLabelText(/Start time/)).toBeNull();
    await userEvent.selectOptions(within(meet).getByRole("combobox", { name: /Pattern/ }), "weekly");
    await userEvent.click(within(meet).getByRole("checkbox", { name: "Tuesday" }));
    await userEvent.click(within(meet).getByRole("checkbox", { name: "Thursday" }));
    await userEvent.type(within(meet).getByLabelText(/Start time/), "15:30");
    await userEvent.type(within(meet).getByLabelText(/End time/), "17:30");
    await userEvent.selectOptions(within(meet).getByRole("combobox", { name: /Time zone/ }), "America/Chicago");

    // Blended asks how many days are on site.
    const delivery = canvas.getByRole("group", { name: "Delivery and site" });
    await userEvent.selectOptions(within(delivery).getByRole("combobox", { name: /Delivery/ }), "blended");
    await userEvent.type(within(delivery).getByRole("textbox", { name: /Days on site each week/ }), "2");
    await userEvent.click(within(delivery).getByRole("checkbox", { name: "Time on site is supervised" }));
    await userEvent.selectOptions(within(delivery).getByRole("combobox", { name: /Site/ }), "site-riverbend-north");
    await userEvent.click(canvas.getByRole("button", { name: "Save calendar" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Admission" })).toBeVisible());
  },
};

/** A calendar that follows the school year, meets twice a week and adds two dates; at most 60 dates. */
export const CalendarFilled: Story = {
  render: () => <ProgramStudioExample existing initialStep="calendar" initialCalendar={filledProgramCalendar} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Follow an academic year" })).toBeChecked();
    await expect(canvas.getByRole("combobox", { name: /Academic year/ })).toHaveValue("ay-2027");
    await expect(canvas.getByText("Spring term")).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: "Tuesday" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Monday" })).not.toBeChecked();
    const keyDates = canvas.getByRole("group", { name: "Terms, closures and key dates" });
    await expect(within(keyDates).getByRole("group", { name: "Date 2" })).toBeVisible();

    await userEvent.click(within(keyDates).getByRole("button", { name: "Remove date 1" }));
    await expect(within(keyDates).queryByRole("group", { name: "Date 2" })).toBeNull();
    await expect(within(keyDates).getByRole("textbox", { name: /Name/ })).toHaveValue("Staff training day");

    // Back to the program's own calendar: the academic year's dates go.
    await userEvent.click(canvas.getByRole("radio", { name: "Use our own calendar" }));
    await expect(canvas.queryByRole("combobox", { name: /Academic year/ })).toBeNull();
    await expect(canvas.queryByText("Spring term")).toBeNull();

    const add = within(keyDates).getByRole("button", { name: "Add a date" });
    for (let count = 1; count < 60; count += 1) await userEvent.click(add);
    await expect(within(keyDates).getByRole("group", { name: "Date 60" })).toBeVisible();
    await expect(add).toBeDisabled();
  },
};

/** A failed save: messages on the fields and on one date's own fields. */
export const CalendarErrors: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={calendarSteps}
      onStepChange={() => undefined}
      step={{
        kind: "calendar",
        ...calendarOptions,
        adoptedDates: programAdoptedDates["ay-2027"],
        dateErrors: { 1: { name: "Name the date.", endsOn: "End on or after the start date." } },
        form: {
          draft: {
            ...filledProgramCalendar,
            endTime: "15:00",
            dates: [
              filledProgramCalendar.dates[0]!,
              { kind: "closure", name: "", startsOn: "2028-02-11", endsOn: "2028-02-01" },
            ],
          },
          onDraftChange: () => undefined,
          serverErrors: {
            endTime: "End after the start time.",
            dates: "Some dates need more details.",
          },
          command: { kind: "failed", detail: "The calendar couldn't be saved. Check the highlighted answers." },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/The calendar couldn't be saved/)).toBeVisible();
    await expect(canvas.getByText("End after the start time.")).toBeVisible();
    await expect(canvas.getByText("Some dates need more details.")).toBeVisible();
    const second = canvas.getByRole("group", { name: "Date 2" });
    await expect(within(second).getByText("Name the date.")).toBeVisible();
    await expect(within(second).getByText("End on or after the start date.")).toBeVisible();
    await expect(within(canvas.getByRole("group", { name: "Date 1" })).queryByText("Name the date.")).toBeNull();
  },
};

/** Answers an organization's blueprint fixed can't be changed, and the page says why. */
export const CalendarLocked: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Workforce Ready"
      steps={calendarSteps}
      onStepChange={() => undefined}
      step={{
        kind: "calendar",
        ...calendarOptions,
        rules: {
          calendarSource: { kind: "locked", source: "Adult workforce training" },
          deliveryMode: { kind: "locked", source: "Adult workforce training" },
          dates: { kind: "locked", source: "Adult workforce training" },
          timezone: { kind: "defaulted", source: "Adult workforce training" },
        },
        form: {
          draft: { ...filledProgramCalendar, calendarSource: "own", academicYearId: "" },
          onDraftChange: () => undefined,
          command: { kind: "idle" },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Set by Adult workforce training; it can't be changed here.").length).toBe(3);
    await expect(canvas.getByText("Suggested by Adult workforce training.")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Follow an academic year" })).toBeDisabled();
    await expect(canvas.getByRole("combobox", { name: /Delivery/ })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Add a date" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Remove date 1" })).toBeDisabled();
    await expect(canvas.getByRole("combobox", { name: /Time zone/ })).toBeEnabled();
  },
};

/** A published version's calendar is read only. */
export const CalendarPublished: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={calendarSteps}
      onStepChange={() => undefined}
      step={{
        kind: "calendar",
        academicYears: [],
        dateKinds: [],
        patterns: [],
        weekdays: [],
        deliveryModes: [],
        sites: [],
        timezones: [],
        locked: "This version is published. Start a new version to change its calendar.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Start a new version to change its calendar/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Save calendar" })).toBeNull();
  },
};

const admissionSteps = [
  ...calendarSteps.slice(0, 4),
  { id: "calendar", title: "Calendar", status: "complete" },
  { id: "admission", title: "Admission", status: "current" },
] as const;

/** Admission, empty: how learners are admitted, how they join, places and registration windows. */
export const Admission: Story = {
  render: () => <ProgramStudioExample existing initialStep="admission" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Admission" })).toBeVisible();
    await expect(canvas.getByText(/Guardian consent is not an admission choice/)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Save admission" }));
    await expect(canvas.getAllByText("Choose how learners are admitted.").length).toBeGreaterThan(0);

    await userEvent.click(canvas.getByRole("radio", { name: "By application" }));
    await userEvent.click(canvas.getByRole("radio", { name: "The full program" }));

    // A waitlist needs a capacity.
    const waitlist = canvas.getByRole("checkbox", { name: "Keep a waitlist when the program is full" });
    await expect(waitlist).toBeDisabled();
    await userEvent.type(canvas.getByRole("textbox", { name: /Capacity/ }), "24");
    await expect(waitlist).toBeEnabled();
    await userEvent.click(waitlist);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Families can enroll several learners together" }));

    // Each registration window needs a label and its dates.
    const registration = canvas.getByRole("group", { name: "Registration" });
    await userEvent.click(within(registration).getByRole("button", { name: "Add a registration window" }));
    const first = within(registration).getByRole("group", { name: "Registration window 1" });
    await userEvent.click(canvas.getByRole("button", { name: "Save admission" }));
    await expect(within(first).getByText("Name the window.")).toBeVisible();
    await expect(within(first).getByText("Choose when registration opens.")).toBeVisible();
    await userEvent.type(within(first).getByRole("textbox", { name: /Label/ }), "Open registration");
    await userEvent.type(within(first).getByLabelText(/Opens on/), "2027-06-01");
    await userEvent.type(within(first).getByLabelText(/Closes on/), "2027-08-20");
    await userEvent.click(canvas.getByRole("button", { name: "Save admission" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Pricing" })).toBeVisible());
  },
};

/** Admission answered, with two registration windows; at most ten windows may be added. */
export const AdmissionFilled: Story = {
  render: () => <ProgramStudioExample existing initialStep="admission" initialAdmission={filledProgramAdmission} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Direct enrollment" })).toBeChecked();
    await expect(canvas.getByRole("textbox", { name: /Capacity/ })).toHaveValue("24");
    const waitlist = canvas.getByRole("checkbox", { name: "Keep a waitlist when the program is full" });
    await expect(waitlist).toBeChecked();
    // Without a capacity there is no waitlist.
    await userEvent.clear(canvas.getByRole("textbox", { name: /Capacity/ }));
    await expect(waitlist).not.toBeChecked();
    await expect(waitlist).toBeDisabled();

    const registration = canvas.getByRole("group", { name: "Registration" });
    await userEvent.click(within(registration).getByRole("button", { name: "Remove registration window 1" }));
    await expect(within(registration).queryByRole("group", { name: "Registration window 2" })).toBeNull();
    await expect(within(registration).getByRole("textbox", { name: /Label/ })).toHaveValue("Open registration");
    const add = within(registration).getByRole("button", { name: "Add a registration window" });
    for (let count = 1; count < 10; count += 1) await userEvent.click(add);
    await expect(within(registration).getByRole("group", { name: "Registration window 10" })).toBeVisible();
    await expect(add).toBeDisabled();
  },
};

/** A failed save: messages on the fields and on one registration window's own fields. */
export const AdmissionErrors: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={admissionSteps}
      onStepChange={() => undefined}
      step={{
        kind: "admission",
        admissions: programAdmissions,
        commitments: programCommitments,
        windowErrors: { 1: { closesOn: "Close on or after the opening date." } },
        form: {
          draft: {
            ...filledProgramAdmission,
            capacity: "0",
            registrationWindows: [
              filledProgramAdmission.registrationWindows[0]!,
              { label: "Open registration", opensOn: "2027-06-01", closesOn: "2027-05-20", lateUntil: "" },
            ],
          },
          onDraftChange: () => undefined,
          serverErrors: {
            capacity: "Enter a whole number from 1 to 10,000.",
            registrationWindows: "Some registration windows need more details.",
          },
          command: { kind: "failed", detail: "Admission couldn't be saved. Check the highlighted answers." },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Admission couldn't be saved/)).toBeVisible();
    await expect(canvas.getByText("Enter a whole number from 1 to 10,000.")).toBeVisible();
    await expect(canvas.getByText("Some registration windows need more details.")).toBeVisible();
    const second = canvas.getByRole("group", { name: "Registration window 2" });
    await expect(within(second).getByText("Close on or after the opening date.")).toBeVisible();
    await expect(
      within(canvas.getByRole("group", { name: "Registration window 1" })).queryByText(
        "Close on or after the opening date.",
      ),
    ).toBeNull();
  },
};

/** Answers an organization's blueprint fixed can't be changed, and the page says why. */
export const AdmissionLocked: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Workforce Ready"
      steps={admissionSteps}
      onStepChange={() => undefined}
      step={{
        kind: "admission",
        admissions: programAdmissions,
        commitments: programCommitments,
        rules: {
          admission: { kind: "locked", source: "Adult workforce training" },
          registrationWindows: { kind: "locked", source: "Adult workforce training" },
          capacity: { kind: "defaulted", source: "Adult workforce training" },
        },
        form: {
          draft: { ...filledProgramAdmission, admission: "sponsored_cohort" },
          onDraftChange: () => undefined,
          command: { kind: "idle" },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Set by Adult workforce training; it can't be changed here.").length).toBe(2);
    await expect(canvas.getByText("Suggested by Adult workforce training.")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Direct enrollment" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Add a registration window" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Remove registration window 1" })).toBeDisabled();
    await expect(canvas.getByRole("textbox", { name: /Capacity/ })).toBeEnabled();
  },
};

/** A published version's admission answers are read only. */
export const AdmissionPublished: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={admissionSteps}
      onStepChange={() => undefined}
      step={{
        kind: "admission",
        admissions: [],
        commitments: [],
        locked: "This version is published. Start a new version to change how learners are admitted.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Start a new version to change how learners are admitted/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Save admission" })).toBeNull();
  },
};

const pricingSteps = [
  ...admissionSteps.slice(0, 5),
  { id: "admission", title: "Admission", status: "complete" },
  { id: "pricing", title: "Pricing", status: "current" },
] as const;

const pricingOptions = {
  priceModels: programPriceModels,
  currencies: programCurrencies,
  billingIntervals: programBillingIntervals,
  refundPolicies: programRefundPolicies,
  fundingSources: programFundingSources,
} as const;

/** Pricing, empty: the answers asked for follow the price model. */
export const Pricing: Story = {
  render: () => <ProgramStudioExample existing initialStep="pricing" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Pricing" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Save pricing" }));
    await expect(canvas.getAllByText("Choose how families pay.").length).toBeGreaterThan(0);

    // Free asks for no amount and no refunds.
    await userEvent.click(canvas.getByRole("radio", { name: "Free" }));
    await expect(canvas.queryByRole("textbox", { name: /Amount/ })).toBeNull();
    await expect(canvas.queryByRole("combobox", { name: /Refunds/ })).toBeNull();

    // A subscription asks for an amount, a currency and how often families pay.
    await userEvent.click(canvas.getByRole("radio", { name: "Subscription" }));
    await userEvent.type(canvas.getByRole("textbox", { name: /Amount/ }), "85.00");
    await expect(canvas.getByRole("combobox", { name: /Currency/ })).toHaveValue("USD");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Billing/ }), "month");

    // Own refund terms are required.
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Refunds/ }), "custom");
    await userEvent.click(canvas.getByRole("button", { name: "Save pricing" }));
    await expect(canvas.getAllByText("Write the refund terms.").length).toBeGreaterThan(0);
    await userEvent.type(canvas.getByRole("textbox", { name: /Refund terms/ }), "Cancel before the 1st of a month.");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Riverbend scholarships" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save pricing" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Website" })).toBeVisible());
  },
};

/** A monthly subscription with its own refund terms and two kinds of funding. */
export const PricingFilled: Story = {
  render: () => <ProgramStudioExample existing initialStep="pricing" initialPricing={filledProgramPricing} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Subscription" })).toBeChecked();
    await expect(canvas.getByRole("textbox", { name: /Amount/ })).toHaveValue("85.00");
    await expect(canvas.getByRole("combobox", { name: /Billing/ })).toHaveValue("month");
    await expect(canvas.getByRole("checkbox", { name: "Education savings accounts" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Employer sponsorship" })).not.toBeChecked();
    // Sponsored programs ask for no amount or billing; refunds stay.
    await userEvent.click(canvas.getByRole("radio", { name: "Sponsored" }));
    await expect(canvas.queryByRole("textbox", { name: /Amount/ })).toBeNull();
    await expect(canvas.queryByRole("combobox", { name: /Billing/ })).toBeNull();
    await expect(canvas.getByRole("combobox", { name: /Refunds/ })).toHaveValue("custom");
  },
};

/** A failed save: messages on the fields. */
export const PricingErrors: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={pricingSteps}
      onStepChange={() => undefined}
      step={{
        kind: "pricing",
        ...pricingOptions,
        form: {
          draft: { ...filledProgramPricing, amount: "85.555", refundTerms: "" },
          onDraftChange: () => undefined,
          serverErrors: {
            amount: "Enter an amount, such as 85.00.",
            refundTerms: "Write the refund terms.",
          },
          command: { kind: "failed", detail: "Pricing couldn't be saved. Check the highlighted answers." },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Pricing couldn't be saved/)).toBeVisible();
    await expect(canvas.getByText("Enter an amount, such as 85.00.")).toBeVisible();
    await expect(canvas.getByText("Write the refund terms.")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: /Amount/ })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Answers an organization's blueprint fixed can't be changed, and the page says why. */
export const PricingLocked: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Workforce Ready"
      steps={pricingSteps}
      onStepChange={() => undefined}
      step={{
        kind: "pricing",
        ...pricingOptions,
        rules: {
          priceModel: { kind: "locked", source: "Adult workforce training" },
          fundingSources: { kind: "locked", source: "Adult workforce training" },
          refundPolicy: { kind: "defaulted", source: "Adult workforce training" },
        },
        form: {
          draft: { ...filledProgramPricing, priceModel: "tuition", billingInterval: "", fundingSources: ["employer"] },
          onDraftChange: () => undefined,
          command: { kind: "idle" },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Set by Adult workforce training; it can't be changed here.").length).toBe(2);
    await expect(canvas.getByText("Suggested by Adult workforce training.")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Free" })).toBeDisabled();
    await expect(canvas.getByRole("checkbox", { name: "Employer sponsorship" })).toBeDisabled();
    await expect(canvas.getByRole("textbox", { name: /Amount/ })).toBeEnabled();
    await expect(canvas.getByRole("combobox", { name: /Refunds/ })).toBeEnabled();
  },
};

/** A published version's pricing is read only. */
export const PricingPublished: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={pricingSteps}
      onStepChange={() => undefined}
      step={{
        kind: "pricing",
        priceModels: [],
        currencies: [],
        billingIntervals: [],
        refundPolicies: [],
        fundingSources: [],
        locked: "This version is published. Start a new version to change its pricing.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Start a new version to change its pricing/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Save pricing" })).toBeNull();
  },
};

const websiteSteps = [
  ...pricingSteps.slice(0, 6),
  { id: "pricing", title: "Pricing", status: "complete" },
  { id: "website", title: "Website", status: "current" },
] as const;

/** Website, empty: the authored text, a live preview beside the facts from other steps, and the page's claims. */
export const Website: Story = {
  render: () => <ProgramStudioExample existing initialStep="website" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Website" })).toBeVisible();
    // Facts come from the other steps; claims say whether they are verified.
    const facts = canvas.getByRole("region", { name: "From your answers" });
    await expect(within(facts).getByText("Ages 8–10")).toBeVisible();
    const claims = canvas.getByRole("region", { name: "Claims" });
    await expect(within(claims).getByText("Needs evidence")).toBeVisible();
    await expect(within(claims).getByText(/Add the standards alignment/)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Save page" }));
    await expect(canvas.getAllByText("Write a headline.").length).toBeGreaterThan(0);
    await expect(canvas.getAllByText("Write a summary.").length).toBeGreaterThan(0);

    const preview = canvas.getByRole("region", { name: "Page preview" });
    await expect(within(preview).getByText("Your headline")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /Headline/ }), "Build robots after school");
    await expect(within(preview).getByRole("heading", { name: "Build robots after school" })).toBeVisible();
    await expect(canvas.getByText("Shown in search results and link previews.")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /Summary/ }), "A robotics club for ages 8 to 10.");

    const highlights = canvas.getByRole("group", { name: "Highlights" });
    await userEvent.click(within(highlights).getByRole("button", { name: "Add a highlight" }));
    await userEvent.type(within(highlights).getByRole("textbox", { name: "Highlight 1" }), "No experience needed");
    await expect(within(preview).getByRole("list", { name: "Highlights" })).toHaveTextContent("No experience needed");

    // A section needs a heading and its text.
    const sections = canvas.getByRole("group", { name: "Sections" });
    await userEvent.click(within(sections).getByRole("button", { name: "Add a section" }));
    const section = within(sections).getByRole("group", { name: "Section 1" });
    await userEvent.click(canvas.getByRole("button", { name: "Save page" }));
    await expect(within(section).getByText("Write a heading.")).toBeVisible();
    await userEvent.type(within(section).getByRole("textbox", { name: /Heading/ }), "What to bring");
    await userEvent.type(within(section).getByRole("textbox", { name: /Text/ }), "A water bottle and a snack.");
    await expect(within(preview).getByRole("heading", { name: "What to bring" })).toBeVisible();

    const questions = canvas.getByRole("group", { name: "Questions families ask" });
    await userEvent.click(within(questions).getByRole("button", { name: "Add a question" }));
    const question = within(questions).getByRole("group", { name: "Question 1" });
    await userEvent.type(within(question).getByRole("textbox", { name: /Question/ }), "Who picks learners up?");
    await userEvent.type(within(question).getByRole("textbox", { name: /Answer/ }), "An approved adult.");
    await userEvent.click(canvas.getByRole("button", { name: "Save page" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Review" })).toBeVisible());
  },
};

/** A written page; up to 6 highlights, 8 sections and 12 questions; a fact opens the step that answers it. */
export const WebsiteFilled: Story = {
  render: () => <ProgramStudioExample existing initialStep="website" initialWebsite={filledProgramWebsite} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const preview = canvas.getByRole("region", { name: "Page preview" });
    await expect(within(preview).getByRole("heading", { name: "Build and program robots after school" })).toBeVisible();
    await expect(within(preview).getByText("Does my child need to know how to code?")).toBeVisible();
    await expect(within(preview).getByText("$85.00 each month")).toBeVisible();

    const highlights = canvas.getByRole("group", { name: "Highlights" });
    await userEvent.click(within(highlights).getByRole("button", { name: "Remove highlight 1" }));
    await expect(within(highlights).getByRole("textbox", { name: "Highlight 1" })).toHaveValue(
      "Every learner takes a robot home in May",
    );
    const addHighlight = within(highlights).getByRole("button", { name: "Add a highlight" });
    for (let count = 2; count < 6; count += 1) await userEvent.click(addHighlight);
    await expect(within(highlights).getByRole("textbox", { name: "Highlight 6" })).toBeVisible();
    await expect(addHighlight).toBeDisabled();

    const sections = canvas.getByRole("group", { name: "Sections" });
    await userEvent.click(within(sections).getByRole("button", { name: "Remove section 1" }));
    await expect(within(sections).queryByRole("group", { name: "Section 2" })).toBeNull();
    const addSection = within(sections).getByRole("button", { name: "Add a section" });
    for (let count = 1; count < 8; count += 1) await userEvent.click(addSection);
    await expect(within(sections).getByRole("group", { name: "Section 8" })).toBeVisible();
    await expect(addSection).toBeDisabled();

    const questions = canvas.getByRole("group", { name: "Questions families ask" });
    const addQuestion = within(questions).getByRole("button", { name: "Add a question" });
    for (let count = 2; count < 12; count += 1) await userEvent.click(addQuestion);
    await expect(within(questions).getByRole("group", { name: "Question 12" })).toBeVisible();
    await expect(addQuestion).toBeDisabled();

    await userEvent.click(canvas.getByRole("button", { name: "Change Price" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Pricing" })).toBeVisible());
  },
};

/** A failed save: messages on the fields and on one section's and one question's own fields. */
export const WebsiteErrors: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={websiteSteps}
      onStepChange={() => undefined}
      step={{
        kind: "website",
        facts: programWebsiteFacts,
        claims: programWebsiteClaims,
        sectionErrors: { 1: { body: "Write the section's text." } },
        questionErrors: { 0: { answer: "Write the answer." } },
        form: {
          draft: {
            ...filledProgramWebsite,
            summary: "",
            sections: [filledProgramWebsite.sections[0]!, { heading: "What to bring", body: "" }],
            questions: [{ question: "Who picks learners up?", answer: "" }],
          },
          onDraftChange: () => undefined,
          serverErrors: {
            summary: "Write a summary.",
            sections: "Some sections need more details.",
            questions: "Some questions need an answer.",
          },
          command: { kind: "failed", detail: "The page couldn't be saved. Check the highlighted answers." },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/The page couldn't be saved/)).toBeVisible();
    await expect(canvas.getByText("Write a summary.")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: /Summary/ })).toHaveAttribute("aria-invalid", "true");
    const second = canvas.getByRole("group", { name: "Section 2" });
    await expect(within(second).getByText("Write the section's text.")).toBeVisible();
    await expect(
      within(canvas.getByRole("group", { name: "Section 1" })).queryByText("Write the section's text."),
    ).toBeNull();
    await expect(
      within(canvas.getByRole("group", { name: "Question 1" })).getByText("Write the answer."),
    ).toBeVisible();
  },
};

/** Answers an organization's blueprint fixed can't be changed, and the page says why. */
export const WebsiteLocked: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Workforce Ready"
      steps={websiteSteps}
      onStepChange={() => undefined}
      step={{
        kind: "website",
        facts: programWebsiteFacts,
        claims: programWebsiteClaims,
        rules: {
          headline: { kind: "locked", source: "Adult workforce training" },
          questions: { kind: "locked", source: "Adult workforce training" },
          summary: { kind: "defaulted", source: "Adult workforce training" },
        },
        form: {
          draft: filledProgramWebsite,
          onDraftChange: () => undefined,
          command: { kind: "idle" },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Set by Adult workforce training; it can't be changed here.").length).toBe(2);
    await expect(canvas.getByText("Suggested by Adult workforce training.")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: /Headline/ })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Add a question" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Remove question 1" })).toBeDisabled();
    await expect(canvas.getByRole("textbox", { name: /Summary/ })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: "Add a section" })).toBeEnabled();
  },
};

/** A published version's page is read only; its facts and claims still show. */
export const WebsitePublished: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={websiteSteps}
      onStepChange={() => undefined}
      step={{
        kind: "website",
        facts: programWebsiteFacts,
        claims: programWebsiteClaims,
        locked: "This version is published. Start a new version to change its page.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Start a new version to change its page/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Save page" })).toBeNull();
    await expect(canvas.getByText("Coaches are background checked")).toBeVisible();
  },
};

const answeredSteps = ["audience", "outcomes", "rules", "calendar", "admission", "pricing", "website"] as const;

const reviewSteps = [
  ...websiteSteps.slice(0, 7),
  { id: "website", title: "Website", status: "complete" },
  { id: "review", title: "Review", status: "current" },
] as const;

/** Every step's answers, for the stories that render the page directly. */
const reviewSections = [
  { step: "start", title: "Start from", answers: [{ label: "Program name", value: "Riverbend Explorers" }] },
  { step: "audience", title: "Who it's for", answers: [{ label: "Bands", value: "Ages 8–10" }] },
  { step: "outcomes", title: "What learners earn", answers: [{ label: "Credit", value: "No" }] },
  { step: "rules", title: "Rules", answers: [{ label: "Attendance", value: "Daily sign-in and sign-out" }] },
  { step: "calendar", title: "Calendar", answers: [{ label: "Meets", value: "Weekly: Tuesday, Thursday" }] },
  { step: "admission", title: "Admission", answers: [{ label: "Capacity", value: "24 learners" }] },
  { step: "pricing", title: "Pricing", answers: [{ label: "Price", value: "Subscription" }] },
  { step: "website", title: "Website", answers: [{ label: "Headline", value: filledProgramWebsite.headline }] },
].map((section) => ({ ...section, complete: true }));

const reviewObligations = {
  organization: programOrganizationObligations,
  families: programFamilyObligations,
  acknowledgements: programAcknowledgements,
  jurisdictions: programJurisdictions,
} as const;

/** Review: every answer with an Edit command, what follows from the answers with reasons, then confirmation. */
export const Review: Story = {
  render: () => (
    <ProgramStudioExample
      existing
      initialStep="review"
      completed={answeredSteps}
      initialRules={filledProgramRules}
      initialCalendar={filledProgramCalendar}
      initialAdmission={filledProgramAdmission}
      initialPricing={filledProgramPricing}
      initialWebsite={filledProgramWebsite}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Review" })).toBeVisible();
    const calendar = canvas.getByRole("region", { name: "Calendar" });
    await expect(within(calendar).getByText("Weekly: Tuesday, Thursday")).toBeVisible();
    await expect(canvas.queryByText(/before you confirm the review/)).toBeNull();

    // Each obligation shows why it applies.
    const organization = canvas.getByRole("region", { name: "You must do" });
    await expect(
      within(organization).getByText("Background checks for every adult who works with learners"),
    ).toBeVisible();
    await expect(within(organization).getByText("Because the program serves minors")).toBeVisible();
    const families = canvas.getByRole("region", { name: "Families must provide" });
    await expect(within(families).getByText("Because enrollment is limited to where learners live")).toBeVisible();
    const acknowledgements = canvas.getByRole("region", { name: "Families will see and acknowledge" });
    await expect(within(acknowledgements).getByText("Because learners are minors")).toBeVisible();

    // A jurisdiction adds its published requirements.
    const jurisdiction = canvas.getByRole("combobox", { name: "Jurisdiction" });
    await expect(jurisdiction).toHaveValue("");
    await userEvent.selectOptions(jurisdiction, "jur-riverbend-county");
    await expect(within(organization).getByText("A child care exemption on file with the county")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Confirm review" }));
    await expect(canvas.getAllByText("Confirm that you have reviewed the answers.").length).toBeGreaterThan(0);
    await userEvent.click(
      canvas.getByRole("checkbox", { name: "I have reviewed these answers and what follows from them" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Confirm review" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Publish" })).toBeVisible());
    await expect(canvas.getByRole("button", { name: "Publish the program" })).toBeEnabled();
  },
};

/** Steps still to finish are named, flagged on their answers, and the review can't be confirmed. */
export const ReviewIncomplete: Story = {
  render: () => <ProgramStudioExample existing initialStep="review" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText(/Finish Who it's for, What learners earn, .* and Website before you confirm/),
    ).toBeVisible();
    const outcomes = canvas.getByRole("region", { name: "What learners earn" });
    await expect(within(outcomes).getByText("Not finished")).toBeVisible();
    await expect(within(canvas.getByRole("region", { name: "Start from" })).queryByText("Not finished")).toBeNull();
    await userEvent.click(
      canvas.getByRole("checkbox", { name: "I have reviewed these answers and what follows from them" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Confirm review" }));
    await expect(canvas.getAllByText("Finish every step before you confirm the review.").length).toBeGreaterThan(0);
  },
};

const openStep = fn();

/** A confirmed review with a jurisdiction chosen; Edit opens a step through onStepChange. */
export const ReviewFilled: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={reviewSteps}
      onStepChange={openStep}
      step={{
        kind: "review",
        sections: reviewSections,
        ...reviewObligations,
        form: {
          draft: { jurisdictionId: "jur-prairie-state", confirmed: true },
          onDraftChange: () => undefined,
          command: { kind: "accepted", detail: "Review confirmed." },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Review confirmed.")).toBeVisible();
    await expect(canvas.getByRole("combobox", { name: "Jurisdiction" })).toHaveValue("jur-prairie-state");
    await expect(
      canvas.getByRole("checkbox", { name: "I have reviewed these answers and what follows from them" }),
    ).toBeChecked();
    await expect(canvas.queryByText("Not finished")).toBeNull();
    openStep.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Edit Website" }));
    await expect(openStep).toHaveBeenCalledWith("website");
  },
};

/** A failed confirmation: the message shows on the confirmation. */
export const ReviewErrors: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={reviewSteps}
      onStepChange={() => undefined}
      step={{
        kind: "review",
        sections: reviewSections,
        ...reviewObligations,
        form: {
          draft: { jurisdictionId: "", confirmed: true },
          onDraftChange: () => undefined,
          serverErrors: { confirmed: "Pricing changed after you reviewed it. Review the answers again." },
          command: { kind: "failed", detail: "The review couldn't be confirmed." },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("The review couldn't be confirmed.")).toBeVisible();
    await expect(canvas.getByText(/Pricing changed after you reviewed it/)).toBeVisible();
    await expect(
      canvas.getByRole("checkbox", { name: "I have reviewed these answers and what follows from them" }),
    ).toHaveAttribute("aria-invalid", "true");
  },
};

/** A jurisdiction an organization's blueprint fixed can't be changed, and the page says why. */
export const ReviewLocked: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Workforce Ready"
      steps={reviewSteps}
      onStepChange={() => undefined}
      step={{
        kind: "review",
        sections: reviewSections,
        ...reviewObligations,
        rules: { jurisdictionId: { kind: "locked", source: "Adult workforce training" } },
        form: {
          draft: { jurisdictionId: "jur-prairie-state", confirmed: false },
          onDraftChange: () => undefined,
          command: { kind: "idle" },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Set by Adult workforce training; it can't be changed here.")).toBeVisible();
    await expect(canvas.getByRole("combobox", { name: /Jurisdiction/ })).toBeDisabled();
    await expect(
      canvas.getByRole("checkbox", { name: "I have reviewed these answers and what follows from them" }),
    ).toBeEnabled();
  },
};

/** A published version's review is read only: the answers and what follows show without Edit or confirmation. */
export const ReviewPublished: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={reviewSteps}
      onStepChange={() => undefined}
      step={{
        kind: "review",
        sections: reviewSections,
        ...reviewObligations,
        locked: "This version is published. Start a new version to review it again.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Start a new version to review it again/)).toBeVisible();
    await expect(canvas.getByText("Because the program charges tuition")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Confirm review" })).toBeNull();
    await expect(canvas.queryByRole("button", { name: "Edit Calendar" })).toBeNull();
  },
};

const publishSteps = [
  ...reviewSteps.slice(0, 8),
  { id: "review", title: "Review", status: "complete" },
  { id: "publish", title: "Publish", status: "current" },
] as const;

const noAction = () => undefined;

/** Publish: three separate actions in order, each its own command; registration and the page can be undone. */
export const Publish: Story = {
  render: () => <ProgramStudioExample existing initialStep="publish" completed={[...answeredSteps, "review"]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Publish" })).toBeVisible();
    const actions = canvas.getByRole("list", { name: "Publishing actions" });
    await expect(within(actions).getByText("Publish the program first.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Open registration" })).toBeNull();

    await userEvent.click(canvas.getByRole("button", { name: "Publish the program" }));
    await waitFor(() => expect(canvas.getByText("The program is published.")).toBeVisible());
    await expect(canvas.queryByRole("button", { name: "Publish the program" })).toBeNull();
    await expect(actions.querySelectorAll("time").length).toBe(1);

    await userEvent.click(canvas.getByRole("button", { name: "Open registration" }));
    await waitFor(() => expect(canvas.getByText("Registration is open.")).toBeVisible());
    await userEvent.click(canvas.getByRole("button", { name: "Put the page live" }));
    await waitFor(() => expect(canvas.getByText("The page is live.")).toBeVisible());
    await expect(canvas.getByRole("button", { name: "Close registration" })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Take the page down" }));
    await waitFor(() => expect(canvas.getByText("The page is down.")).toBeVisible());
    await expect(canvas.getByRole("button", { name: "Put the page live" })).toBeEnabled();
    await expect(canvas.queryByText("The page is live.")).toBeNull();
  },
};

/** Nothing done yet: publishing is available and the rest wait for it. */
export const PublishNothingDone: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={publishSteps}
      onStepChange={noAction}
      step={{
        kind: "publish",
        actions: programPublishActions({ done: {}, reviewConfirmed: true, onAction: noAction, onUndo: noAction }),
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Publish the program" })).toBeEnabled();
    await expect(canvas.getByText("Publish the program first.")).toBeVisible();
    await expect(canvas.getByText("Open registration first.")).toBeVisible();
    await expect(within(canvas.getByRole("list", { name: "Publishing actions" })).getAllByText("Blocked").length).toBe(
      2,
    );
  },
};

/** Published, with registration available to open and the page still waiting. */
export const PublishPublished: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={publishSteps}
      onStepChange={noAction}
      step={{
        kind: "publish",
        actions: programPublishActions({
          done: { publish: "2027-04-26T15:00:00Z" },
          reviewConfirmed: true,
          commands: { publish: { kind: "accepted", detail: "The program is published." } },
          onAction: noAction,
          onUndo: noAction,
        }),
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("The program is published.")).toBeVisible();
    await expect(canvas.getByText(/^Apr 26, 2027/)).toHaveAttribute("datetime", "2027-04-26T15:00:00Z");
    await expect(canvas.queryByRole("button", { name: "Publish the program" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Open registration" })).toBeEnabled();
    await expect(canvas.getByText("Open registration first.")).toBeVisible();
  },
};

/** Everything done: registration can be closed and the page taken down. */
export const PublishAllDone: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={publishSteps}
      onStepChange={noAction}
      step={{
        kind: "publish",
        actions: programPublishActions({
          done: {
            publish: "2027-04-26T15:00:00Z",
            open_registration: "2027-05-03T13:00:00Z",
            go_live: "2027-05-03T13:05:00Z",
          },
          reviewConfirmed: true,
          onAction: noAction,
          onUndo: noAction,
        }),
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const actions = canvas.getByRole("list", { name: "Publishing actions" });
    await expect(actions.querySelectorAll("time").length).toBe(3);
    await expect(canvas.getByRole("button", { name: "Close registration" })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: "Take the page down" })).toBeEnabled();
    await expect(canvas.queryByRole("button", { name: "Put the page live" })).toBeNull();
  },
};

/** Before the review is confirmed nothing can be published. */
export const PublishBlocked: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={publishSteps}
      onStepChange={noAction}
      step={{
        kind: "publish",
        actions: programPublishActions({ done: {}, reviewConfirmed: false, onAction: noAction, onUndo: noAction }),
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Confirm the review first.")).toBeVisible();
    await expect(within(canvas.getByRole("list", { name: "Publishing actions" })).getAllByText("Blocked").length).toBe(
      3,
    );
    await expect(canvas.queryByRole("button", { name: "Publish the program" })).toBeNull();
  },
};

/** A failed command shows its message on its own action, which can be tried again. */
export const PublishErrors: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={publishSteps}
      onStepChange={noAction}
      step={{
        kind: "publish",
        actions: programPublishActions({
          done: { publish: "2027-04-26T15:00:00Z" },
          reviewConfirmed: true,
          commands: {
            open_registration: {
              kind: "failed",
              detail: "Registration couldn't be opened: the first registration window has already closed.",
            },
          },
          onAction: noAction,
          onUndo: noAction,
        }),
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Registration couldn't be opened/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Open registration" })).toBeEnabled();
  },
};

/** Someone who can't publish sees each action's state without its commands. */
export const PublishReadOnly: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={publishSteps}
      onStepChange={noAction}
      step={{
        kind: "publish",
        locked: "Only the program's owners can publish it.",
        actions: programPublishActions({ done: { publish: "2027-04-26T15:00:00Z" }, reviewConfirmed: true }),
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Only the program's owners can publish it.")).toBeVisible();
    await expect(canvas.getByText("Ready")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Open registration" })).toBeNull();
  },
};

/** A blueprint answered the whole step: it opens as a summary until the person changes it. */
export const AnsweredByBlueprint: Story = {
  render: () => <ProgramStudioExample existing initialStep="audience" answeredByBlueprint />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/After-school enrichment answered this step/)).toBeVisible();
    await expect(canvas.getByText("Grades K–2, Grades 3–5, Grades 6–8")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change answers" }));
    await expect(canvas.getByRole("checkbox", { name: /Grades 6–8/ })).toBeChecked();
  },
};

/** Fields an organization's blueprint fixed can't be changed, and the page says why. */
export const LockedFields: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Workforce Ready"
      steps={[
        { id: "start", title: "Start from", status: "complete" },
        { id: "audience", title: "Who it's for", status: "current" },
        { id: "outcomes", title: "What learners earn", status: "upcoming" },
      ]}
      onStepChange={() => undefined}
      step={{
        kind: "audience",
        bands: programAudienceBands,
        rules: {
          audience: { kind: "locked", source: "Adult workforce training" },
          adultBands: { kind: "defaulted", source: "Adult workforce training" },
        },
        form: {
          draft: {
            audience: "adults",
            minorBasis: "grade",
            minorBands: [],
            adultBands: ["adult_core"],
            customMinAge: "",
            customMaxAge: "",
            ageMeasuredOn: "enrollment_date",
            ageCutoffDate: "",
            familyParticipation: "none",
            ageExceptionsAllowed: false,
          },
          onDraftChange: () => undefined,
          command: { kind: "idle" },
          onSubmit: () => undefined,
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Set by Adult workforce training; it can't be changed here.")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Both" })).toBeDisabled();
    await expect(canvas.queryByRole("group", { name: "Children and teens" })).toBeNull();
  },
};

/** A published version: its answers are read only. */
export const Published: Story = {
  render: () => (
    <ProgramStudioPage
      programName="Riverbend Explorers"
      steps={[
        { id: "start", title: "Start from", status: "complete" },
        { id: "audience", title: "Who it's for", status: "complete" },
        { id: "outcomes", title: "What learners earn", status: "current" },
      ]}
      onStepChange={() => undefined}
      step={{
        kind: "outcomes",
        credentialTypes: [],
        unitTypes: [],
        locked: "This version is published. Start a new version to change what learners earn.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/This version is published/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Save what learners earn" })).toBeNull();
  },
};

export const Loading: Story = {
  render: () => (
    <ProgramStudioPage
      steps={[{ id: "start", title: "Start from", status: "current" }]}
      onStepChange={() => undefined}
      state={{ kind: "loading" }}
      step={{ kind: "start", blueprints: [] }}
    />
  ),
};

export const LoadFailed: Story = {
  render: () => (
    <ProgramStudioPage
      steps={[{ id: "start", title: "Start from", status: "current" }]}
      onStepChange={() => undefined}
      state={{ kind: "error", message: "The program couldn't be loaded." }}
      onRetry={() => undefined}
      step={{ kind: "start", blueprints: [] }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("The program couldn't be loaded.")).toBeVisible();
  },
};

/** An unsaved draft was brought back: said once, before the step, with a way to start over. */
export const DraftBroughtBack: Story = {
  render: () => (
    <ProgramStudioPage
      steps={[{ id: "start", title: "Start from", status: "current" }]}
      onStepChange={() => undefined}
      notice={
        <Notice tone="info">
          <Inline>
            <span>We brought back what you wrote here earlier.</span>
            <Button type="button" size="sm" variant="outline">
              Start over
            </Button>
          </Inline>
        </Notice>
      }
      step={{ kind: "start", blueprints: [] }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("We brought back what you wrote here earlier.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Start over" })).toBeVisible();
  },
};
