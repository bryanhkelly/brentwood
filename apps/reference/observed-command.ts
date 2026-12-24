import { executeCommand, type CommandContract } from "./interaction-contract";
import { reportReferenceAction } from "./reference-activity";

/** Used at reference UI command entry points only. Observing intent does not certify a persisted result.
 * Keep the domain transition pure for simulations, replay and the contract tests. */
export function executeObservedCommand<State, Input, Context>(
  contract: CommandContract<State, Input, Context>,
  state: State,
  input: Input,
  context: Context,
) {
  reportReferenceAction("command." + contract.id);
  return executeCommand(contract, state, input, context);
}
