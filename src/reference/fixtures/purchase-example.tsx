import { useState, type ReactNode } from "react";
import { InstitutionalPurchasingPage } from "../../index";
import { changePurchase, type PurchaseRecord } from "./commerce-state";

export function Purchase({
  organization = false,
  record,
  onChange,
  details,
}: {
  organization?: boolean;
  record?: PurchaseRecord;
  onChange?: (record: PurchaseRecord) => void;
  /** Caller-owned related navigation, passed to the page's details slot. */
  details?: ReactNode;
}) {
  const [local, setLocal] = useState<PurchaseRecord>({ beneficiary: "self", status: "review" });
  const current = record ?? local;
  const { beneficiary, status: state } = current;
  const persist = onChange ?? setLocal;
  const payer = organization ? "Cedar Learning Center" : "Jordan Lee";
  return (
    <InstitutionalPurchasingPage
      organization={organization}
      payer={payer}
      recipient={organization || beneficiary === "self" ? payer : "Taylor Lee"}
      amount={organization ? "USD 240.00" : "USD 60.00"}
      offering={organization ? "Digital skills curriculum" : "Digital skills workshop"}
      release="Published revision 2"
      delivery={organization ? "Organization curriculum license" : "Four facilitated sessions"}
      subtitle="Illustrative offering and settlement records. No actual charge."
      beneficiary={beneficiary}
      beneficiaries={[
        { id: "self", label: "Jordan Lee (self)" },
        { id: "dependent", label: "Taylor Lee (dependent)" },
      ]}
      state={state}
      onBeneficiaryChange={(id) => {
        if (state !== "review" && state !== "failed") return;
        if (organization || (id !== "self" && id !== "dependent")) return;
        persist({ beneficiary: id, status: "review" });
      }}
      onSubmitPayment={() => persist(changePurchase(current, "submit"))}
      onRefreshPayment={() => persist(changePurchase(current, "payment"))}
      onRefreshAccess={() => persist(changePurchase(current, "access"))}
      details={details}
    />
  );
}
