import { useState } from "react";
import { InstitutionalPurchasingPage, type PurchaseStatus } from "../../index";

export function Purchase({ organization = false }: { organization?: boolean }) {
  const [beneficiary, setBeneficiary] = useState("self");
  const [state, setState] = useState<PurchaseStatus>("review");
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
        setBeneficiary(id);
        setState("review");
      }}
      onSubmitPayment={() => setState(state === "failed" ? "pending" : "failed")}
      onRefreshPayment={() => { if (state === "pending") setState("settled"); }}
      onRefreshAccess={() => { if (state === "settled") setState("fulfilled"); }}
    />
  );
}
