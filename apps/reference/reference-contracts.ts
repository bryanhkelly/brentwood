import { distributedClassContracts } from "./distributed-class-operations.ts";
import { enrollmentContracts } from "./enrollment-operations.ts";
import { programClassContracts } from "./program-class-operations.ts";
import type { RegisteredContract } from "./interaction-contract.ts";
import { communityContractRegistry } from "./community-education-state.ts";

/** Every simulated operation family, for registry verification and SDK reconciliation. */
export const referenceContractFamilies: Record<string, readonly RegisteredContract[]> = {
  "distributed-class": distributedClassContracts,
  "program-class": programClassContracts,
  enrollment: enrollmentContracts,
  "community-education": communityContractRegistry,
};

export const referenceContracts: readonly RegisteredContract[] = Object.values(referenceContractFamilies).flat();
