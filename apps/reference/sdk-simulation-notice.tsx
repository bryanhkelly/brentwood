import { Notice } from "@becomuna/brentwood";
import type { SdkBinding } from "./interaction-contract";
import { contractById } from "./reference-contracts";

export function sdkBindingNotice(binding: SdkBinding) {
  if (binding.status === "mapped") return null;
  if (binding.status === "partial")
    return (
      "Simulation only: Becomuna exposes " +
      binding.operationId +
      " (" +
      binding.method +
      " " +
      binding.path +
      "), but this action still gaps — " +
      binding.gap
    );
  return "Simulation only: no Becomuna operation — " + binding.gap;
}

export function SdkSimulationNotice({ operationId }: { operationId: string }) {
  const contract = contractById(operationId);
  if (!contract) return null;
  const text = sdkBindingNotice(contract.sdk);
  return text ? (
    <Notice tone="attention">{text}</Notice>
  ) : null;
}