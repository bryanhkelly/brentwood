import type { RecordChoice } from "../../components/workspace/record-choice";

/** Fictional records that story forms choose from. People see the names; the forms save the values. */
export const recordChoices = {
  organizations: [
    { value: "organization-1", label: "Community Learning Network" },
    { value: "org-north", label: "North Learning Center" },
  ],
  programs: [
    { value: "deployment-pilot", label: "Digital skills pilot", description: "Community Learning Center" },
    { value: "deployment-health", label: "Community health", description: "North campus" },
  ],
  classes: [
    { value: "class-1", label: "AI & Digital Skills", description: "Mondays, 9:00 AM" },
    { value: "class-2", label: "Community leadership", description: "Thursdays, 6:00 PM" },
  ],
  learners: [
    { value: "alex", label: "Alex Morgan", description: "Adult learner" },
    { value: "jordan", label: "Jordan Lee", description: "Grade 7" },
    { value: "sam", label: "Sam Rivera", description: "Grade 4" },
  ],
  enrollments: [
    { value: "class-enrollment-1", label: "Alex Morgan", description: "AI & Digital Skills" },
    { value: "class-enrollment-2", label: "Jordan Lee", description: "Community leadership" },
  ],
  heldSeats: [{ value: "seat-1", label: "Sam Rivera", description: "AI & Digital Skills, held until 4:00 PM" }],
  cohorts: [{ value: "cohort-spring", label: "Spring 2027 cohort", description: "12 of 20 places filled" }],
  offers: [{ value: "offer-1", label: "Alex Morgan", description: "Offer accepted Dec 3, 2026" }],
  students: [
    { value: "student-1", label: "Alex Morgan", description: "Student S-1042" },
    { value: "student-2", label: "Jordan Lee", description: "Student S-1043" },
  ],
  schoolYears: [{ value: "year-2026", label: "2026–2027" }],
  terms: [
    { value: "term-fall", label: "Fall 2026" },
    { value: "term-spring", label: "Spring 2027" },
  ],
  releasedGrades: [{ value: "outcome-1", label: "Digital skills", description: "92%, released Dec 1, 2026" }],
  officialGrades: [{ value: "grade-1", label: "Digital skills", description: "Alex Morgan, A−" }],
  graduationRequirements: [{ value: "requirement-1", label: "Digital skills certificate", description: "3 credits" }],
} satisfies Record<string, readonly RecordChoice[]>;
