import { curriculumContracts } from "./curriculum-operations.ts";
import { classInstructionContracts } from "./class-instruction-operations.ts";
import { dailyAttendanceContracts } from "./daily-attendance-operations.ts";
import { assessmentContracts } from "./assessment-operations.ts";
import { distributedClassContracts } from "./distributed-class-operations.ts";
import { enrollmentContracts } from "./enrollment-operations.ts";
import { personalEnrollmentContracts } from "./personal-enrollment-operations.ts";
import { seatContracts } from "./seat-operations.ts";
import { programClassContracts } from "./program-class-operations.ts";
import type { RegisteredContract } from "./interaction-contract.ts";

/** Every simulated operation family, for registry verification and SDK reconciliation. */
export const referenceContractFamilies: Record<string, readonly RegisteredContract[]> = {
  "distributed-class": distributedClassContracts,
  "program-class": programClassContracts,
  enrollment: enrollmentContracts,
  "personal-enrollment": personalEnrollmentContracts,
  "class-seats": seatContracts,
  "fixed-assessment": assessmentContracts,
  "daily-attendance": dailyAttendanceContracts,
  "class-instruction": classInstructionContracts,
  "curriculum-lifecycle": curriculumContracts,
};

export const referenceContracts: readonly RegisteredContract[] = Object.values(referenceContractFamilies).flat();

const contractsById = new Map(referenceContracts.map((contract) => [contract.id, contract]));

export function contractById(id: string) {
  return contractsById.get(id);
}
