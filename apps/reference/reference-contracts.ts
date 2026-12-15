import { distributedClassContracts } from "./distributed-class-operations.ts";
import { enrollmentContracts } from "./enrollment-operations.ts";
import { personalEnrollmentContracts } from "./personal-enrollment-operations.ts";
import { programClassContracts } from "./program-class-operations.ts";
import type { RegisteredContract } from "./interaction-contract.ts";

/** Every simulated operation family, for registry verification and SDK reconciliation. */
export const referenceContractFamilies: Record<string, readonly RegisteredContract[]> = {
  "distributed-class": distributedClassContracts,
  "program-class": programClassContracts,
  enrollment: enrollmentContracts,
  "personal-enrollment": personalEnrollmentContracts,
};

export const referenceContracts: readonly RegisteredContract[] = Object.values(referenceContractFamilies).flat();
