/**
 * Reference simulation adapters.
 *
 * Becomuna is the sole authority for business contracts: entities, queries, commands, permissions,
 * validation and invariants. This module does not define them. It gives the private reference
 * application one consistent way to simulate a Becomuna operation in the browser and to record which
 * Becomuna OpenAPI operation it simulates, or the exact gap where none exists. Roles, error codes and
 * effects here are simulation labels for presentation and acceptance, not authorization or business
 * rules; where they disagree with Becomuna, Becomuna is correct and the adapter must change.
 *
 * Pages call `executeCommand` and render the observable result (applied, unchanged or rejected), and
 * derive availability from `commandAvailability`, so a production SDK adapter can replace the
 * simulated `apply` without redesigning pages. Bindings are verified in both directions against
 * Becomuna by `npm run reference:sdk`. Nothing here is exported by the published Brentwood package;
 * `interaction-contract.test.ts` enforces that the library entry cannot reach reference code.
 */

/** Workspaces whose derived projections an operation can change. */
export type ReferenceWorkspace =
  | "curriculum"
  | "deployment"
  | "site-operations"
  | "discovery"
  | "registration"
  | "registrar"
  | "facilitation"
  | "calendar"
  | "learner"
  | "academic-records"
  | "intelligence";

/** Synthetic role scopes. These describe intent; the reference app does not claim authorization. */
export type ReferenceRole =
  "network-administrator" | "regional-coordinator" | "site-administrator" | "registrar" | "facilitator" | "learner";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Correspondence to Becomuna's canonical OpenAPI/SDK, recorded against an exact Becomuna revision. */
export type SdkBinding =
  | { status: "mapped"; operationId: string; method: HttpMethod; path: string }
  | { status: "partial"; operationId: string; method: HttpMethod; path: string; gap: string }
  | { status: "gap"; gap: string };

/** Becomuna main revision whose `packages/contracts/openapi/openapi.json` the bindings were reconciled against. */
export const sdkReconciliationRevision = "42c74ca162d8c0083ec8b2b2414a3e9bd59a4c9a";

export type OperationErrorCode = "precondition-failed" | "invalid-input" | "conflict";

export type OperationError = {
  code: OperationErrorCode;
  /** Actionable explanation suitable for direct display. */
  message: string;
};

export type CommandContract<State, Input, Context> = {
  id: string;
  kind: "command";
  summary: string;
  roles: readonly ReferenceRole[];
  sdk: SdkBinding;
  /** Workspaces whose projections change when the command is applied. */
  effects: readonly ReferenceWorkspace[];
  /** Returns the reason the command cannot run, or null when it may run. */
  validate: (state: State, input: Input, context: Context) => OperationError | null;
  /** Returns a reason when the requested outcome already holds; replay is reported, not re-applied. */
  satisfied?: (state: State, input: Input, context: Context) => string | null;
  apply: (state: State, input: Input, context: Context) => State;
};

export type CommandResult<State> =
  | { status: "applied"; operation: string; state: State; effects: readonly ReferenceWorkspace[] }
  | { status: "unchanged"; operation: string; state: State; reason: string }
  | { status: "rejected"; operation: string; state: State; error: OperationError };

/** Reference adapter: validates, applies and reports one simulated command. */
export function executeCommand<State, Input, Context>(
  contract: CommandContract<State, Input, Context>,
  state: State,
  input: Input,
  context: Context,
): CommandResult<State> {
  const reason = contract.satisfied?.(state, input, context) ?? null;
  if (reason !== null) return { status: "unchanged", operation: contract.id, state, reason };
  const error = contract.validate(state, input, context);
  if (error) return { status: "rejected", operation: contract.id, state, error };
  return {
    status: "applied",
    operation: contract.id,
    state: contract.apply(state, input, context),
    effects: contract.effects,
  };
}

export type CommandAvailability = { available: true } | { available: false; reason: string };

/**
 * Whether a command can produce a change now. Pages derive enabled state and prerequisite guidance
 * from the contract rather than restating its rules.
 */
export function commandAvailability<State, Input, Context>(
  contract: CommandContract<State, Input, Context>,
  state: State,
  input: Input,
  context: Context,
): CommandAvailability {
  const reason = contract.satisfied?.(state, input, context) ?? contract.validate(state, input, context)?.message;
  return reason ? { available: false, reason } : { available: true };
}

export function precondition(message: string): OperationError {
  return { code: "precondition-failed", message };
}

export function invalidInput(message: string): OperationError {
  return { code: "invalid-input", message };
}

const workspaceLabels: Record<ReferenceWorkspace, string> = {
  curriculum: "curriculum",
  deployment: "deployment",
  "site-operations": "site operations",
  discovery: "discovery",
  registration: "registration",
  registrar: "registrar",
  facilitation: "facilitation",
  calendar: "calendar",
  learner: "learner Class",
  "academic-records": "academic records",
  intelligence: "intelligence",
};

/** Plain-language outcome for an operation result, used for polite or assertive feedback. */
/** Short label for UI when a command uses a partial or gap SDK binding. */
export function sdkSimulationLabel(binding: SdkBinding) {
  if (binding.status === "mapped") return null;
  if (binding.status === "partial") return "Partial Becomuna binding (" + binding.operationId + ")";
  return "No Becomuna operation bound";
}

export function describeCommandResult(result: CommandResult<unknown>, success: string) {
  if (result.status === "rejected") return result.error.message;
  if (result.status === "unchanged") return result.reason;
  const updated = result.effects.map((effect) => workspaceLabels[effect]);
  return updated.length ? success + " Updated " + listFormat(updated) + "." : success;
}

function listFormat(items: readonly string[]) {
  if (items.length < 3) return items.join(" and ");
  return items.slice(0, -1).join(", ") + " and " + items.at(-1);
}

/** Every registered contract, for contract-level verification and SDK gap reporting. */
export type RegisteredContract = Pick<
  CommandContract<unknown, unknown, unknown>,
  "id" | "kind" | "summary" | "roles" | "sdk" | "effects"
>;
