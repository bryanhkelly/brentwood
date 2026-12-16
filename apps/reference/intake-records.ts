/** Evidence for synthetic admissions and faculty decisions. Domain status remains authoritative. */
export const intakeSpecifications = {
  "dashboard:registration:demo-ministry": {
    noteLabel: "Learning goals",
    checks: ["Review certificate program requirements", "Confirm availability for the program"],
  },
  "dashboard:registration:demo-secondary": {
    noteLabel: "Academic preparation notes",
    checks: ["Review academic entry requirements", "Review required academic records"],
  },
  "family:registration:demo-after-school": {
    noteLabel: "Participation notes",
    checks: ["Confirm guardian relationship", "Review participation and safeguarding requirements"],
  },
} as const;

/** Faculty decisions are recorded per registry site (`center`, `east-bay` or a created `site-N`). */
const facultyIntake = {
  "siteHome:faculty-invite": {
    noteLabel: "Selection and interview notes",
    checks: ["Review role and delivery needs", "Review candidate qualifications", "Review interview and references"],
  },
  "practice:faculty-onboarding": {
    noteLabel: "Orientation and availability notes",
    checks: ["Review faculty responsibilities", "Acknowledge orientation and safeguarding requirements"],
  },
} as const;
const facultyKey = /^(siteHome:faculty-invite|practice:faculty-onboarding):(center|east-bay|site-[1-9]\d*)$/;

export type FacultyIntakeKey = `${keyof typeof facultyIntake}:${string}`;
export type IntakeKey = keyof typeof intakeSpecifications | FacultyIntakeKey;

/** The registry site a faculty intake key belongs to. */
export function facultyIntakeSite(key: string) {
  return facultyKey.exec(key)?.[2];
}
export type IntakeRecord = { note: string; checks: string[] };
export type IntakeRecords = Partial<Record<IntakeKey, IntakeRecord>>;

export function intakeSpec(key: string): { noteLabel: string; checks: readonly string[] } | undefined {
  if (Object.hasOwn(intakeSpecifications, key)) return intakeSpecifications[key as keyof typeof intakeSpecifications];
  const faculty = facultyKey.exec(key);
  return faculty ? facultyIntake[faculty[1] as keyof typeof facultyIntake] : undefined;
}

export function intakeRecord(key: string, note: unknown, checks: unknown): IntakeRecord | undefined {
  const spec = intakeSpec(key);
  if (!spec || typeof note !== "string" || !note.trim() || !Array.isArray(checks)) return undefined;
  const selected = spec.checks.filter((check) => checks.includes(check));
  if (selected.length !== spec.checks.length) return undefined;
  return { note: note.trim().slice(0, 1000), checks: selected };
}

export function restoreIntakeRecords(raw: unknown, allowed: (key: IntakeKey) => boolean): IntakeRecords {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: IntakeRecords = {};
  for (const key of Object.keys(raw) as IntakeKey[]) {
    if (!intakeSpec(key) || !allowed(key)) continue;
    const record = (raw as IntakeRecords)[key];
    const valid = intakeRecord(key, record?.note, record?.checks);
    if (valid) result[key] = valid;
  }
  return result;
}

export function intakeFacts(records: IntakeRecords | undefined, key: IntakeKey) {
  const record = records?.[key];
  return record
    ? [
        { label: intakeSpec(key)?.noteLabel ?? "Notes", value: record.note },
        { label: "Requirements reviewed", value: record.checks.join(" · ") },
      ]
    : [{ label: "Preparation evidence", value: "No structured record (earlier reference workflow)" }];
}
