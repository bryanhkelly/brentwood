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
  "siteHome:faculty-invite:center": {
    noteLabel: "Selection and interview notes",
    checks: ["Review role and delivery needs", "Review candidate qualifications", "Review interview and references"],
  },
  "siteHome:faculty-invite:east-bay": {
    noteLabel: "Selection and interview notes",
    checks: ["Review role and delivery needs", "Review candidate qualifications", "Review interview and references"],
  },
  "practice:faculty-onboarding:center": {
    noteLabel: "Orientation and availability notes",
    checks: ["Review faculty responsibilities", "Acknowledge orientation and safeguarding requirements"],
  },
  "practice:faculty-onboarding:east-bay": {
    noteLabel: "Orientation and availability notes",
    checks: ["Review faculty responsibilities", "Acknowledge orientation and safeguarding requirements"],
  },
} as const;

export type IntakeKey = keyof typeof intakeSpecifications;
export type IntakeRecord = { note: string; checks: string[] };
export type IntakeRecords = Partial<Record<IntakeKey, IntakeRecord>>;

export function intakeSpec(key: string) {
  return Object.hasOwn(intakeSpecifications, key) ? intakeSpecifications[key as IntakeKey] : undefined;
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
  for (const key of Object.keys(intakeSpecifications) as IntakeKey[]) {
    if (!allowed(key)) continue;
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
        { label: intakeSpecifications[key].noteLabel, value: record.note },
        { label: "Requirements reviewed", value: record.checks.join(" · ") },
      ]
    : [{ label: "Preparation evidence", value: "No structured record (earlier reference workflow)" }];
}
