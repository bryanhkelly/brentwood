import { useState } from "react";
import { ActionDialog, Button, Field, Notice, Select, Stack, useFormValidation } from "@becomuna/brentwood";
import type { DemoOffering } from "./ecosystem-state";
import { transferDestinations } from "./enrollment-change-state";

type Kind = "withdraw" | "transfer";

/** Withdraw from or transfer out of a personal Class. Completed activity history is kept on the record. */
export function PersonalEnrollmentChange({
  offering,
  placements,
  offerings,
  onWithdraw,
  onTransfer,
}: {
  offering: DemoOffering;
  placements: Record<string, string[]>;
  offerings: readonly DemoOffering[];
  onWithdraw: () => string | void;
  onTransfer: (toOfferingId: string) => string | void;
}) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>("withdraw");
  const [destination, setDestination] = useState("");
  const [operationError, setOperationError] = useState<string>();
  const destinations = transferDestinations(placements, offering.id, offerings);
  const check = useFormValidation(
    kind === "transfer" && !destinations.some((item) => item.id === destination)
      ? [{ id: "enrollment-change-destination", label: "Destination class", message: "Choose a destination class." }]
      : [],
  );
  const completed = placements[offering.id]?.length ?? 0;
  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setKind("withdraw");
          setDestination("");
          setOperationError(undefined);
          check.reset();
          setOpen(true);
        }}
      >
        Change enrollment
      </Button>
      <ActionDialog
        open={open}
        destructive={kind === "withdraw"}
        title="Change enrollment"
        description={
          "Leave " +
          offering.title +
          " or move to another open class. " +
          (completed
            ? completed +
              (completed === 1 ? " completed activity stays" : " completed activities stay") +
              " in your learning history."
            : "Your learning history is kept.")
        }
        confirmLabel={kind === "withdraw" ? "Withdraw from class" : "Transfer class"}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          if (!check.check()) return;
          const error = kind === "withdraw" ? onWithdraw() : onTransfer(destination);
          if (error) {
            setOperationError(error);
            return;
          }
          setOpen(false);
        }}
      >
        <Stack>
          {operationError && <Notice tone="attention">{operationError}</Notice>}
          <Field label="Change">
            <Select
              value={kind}
              onChange={(event) => {
                setOperationError(undefined);
                setKind(event.target.value === "transfer" ? "transfer" : "withdraw");
              }}
            >
              <option value="withdraw">Withdraw from this class</option>
              <option value="transfer" disabled={!destinations.length}>
                Transfer to another class
              </option>
            </Select>
          </Field>
          {kind === "transfer" && (
            <Field
              label="Destination class"
              description="Only open classes you are not already registered for are listed. Progress does not transfer."
              error={check.error("enrollment-change-destination")}
            >
              <Select
                id="enrollment-change-destination"
                value={destination}
                onChange={(event) => {
                  setOperationError(undefined);
                  setDestination(event.target.value);
                }}
              >
                <option value="">Select a class</option>
                {destinations.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title} · {item.site}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          {!destinations.length && <Notice>No other open classes are available for transfer right now.</Notice>}
        </Stack>
      </ActionDialog>
    </>
  );
}
