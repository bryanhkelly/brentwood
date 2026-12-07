import { useState } from "react";
import {
  ActionDialog,
  Button,
  DirectoryTable,
  Field,
  Grid,
  Inline,
  Input,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  Select,
  Stack,
  StatusBadge,
  Typography,
} from "@becomuna/brentwood";
import {
  acceptAgreement,
  activeAgreement,
  agreementLabel,
  agreementModels,
  agreementTerms,
  allocation,
  canSettle,
  forecast,
  money,
  offerAgreement,
  pinnedAgreement,
  practiceSites,
  practiceSiteName,
  settlePayment,
  type AgreementModel,
  type PracticeSite,
} from "./educator-state";
import { educatorClassPath, routes } from "./routes";
import { licensingTotals } from "./licensing-state";
import { professionalTotals } from "./professional-state";
import { siteProjection, type PilotState } from "./state";

export function EducatorCommerce({
  kind,
  state,
  update,
  go,
}: {
  kind: "educatorAgreements" | "siteAgreements" | "educatorEarnings";
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const [site, setSite] = useState<PracticeSite>("center");
  const [model, setModel] = useState<AgreementModel>("revenue-share");
  const [amount, setAmount] = useState("30");
  const [confirm, setConfirm] = useState<{ kind: "accept" | "settle"; id: string } | null>(null);
  const practice = state.practice;
  const siteLabel = (id: PracticeSite) => practiceSiteName(id, siteProjection(state).site);
  const operator = kind === "siteAgreements";
  const earnings = kind === "educatorEarnings";
  const agreement = activeAgreement(practice, site);
  const pending = practice.agreements.some((item) => item.site === site && item.status === "offered");
  const value = model === "community" ? 0 : Number(amount);
  const canOffer =
    practice.affiliations[site] === "active" &&
    !pending &&
    (model === "community" ||
      (!!amount.trim() &&
        Number.isSafeInteger(value) &&
        (model === "revenue-share" ? value >= 0 && value <= 100 : value > 0 && value <= 10000)));
  const published = practice.offerings.filter(
    (item) => item.status === "published" && (!operator || item.site === site),
  );
  const paid = published.filter((item) => item.payment !== "none");
  const settled = paid.filter((item) => item.payment === "settled");
  const collected = paid.reduce((total, item) => total + item.tuition * 100, 0);
  const payout = settled.reduce(
    (total, item) => total + allocation(pinnedAgreement(practice, item), item.tuition * 100).educator,
    0,
  );
  const siteTotal = settled.reduce(
    (total, item) => total + allocation(pinnedAgreement(practice, item), item.tuition * 100).site,
    0,
  );
  const projected = published.reduce((total, item) => total + forecast(practice, item).educator, 0);
  const pendingAgreement =
    confirm?.kind === "accept" ? practice.agreements.find((item) => item.id === confirm.id) : undefined;
  const pendingSettlement = confirm?.kind === "settle" ? paid.find((item) => item.id === confirm.id) : undefined;
  const settlement = pendingSettlement
    ? allocation(pinnedAgreement(practice, pendingSettlement), pendingSettlement.tuition * 100)
    : undefined;
  return (
    <PageFrame width="wide">
      <PageHeader
        eyebrow={operator ? "Site operations" : "Independent educator"}
        title={earnings ? "Earnings" : operator ? "Faculty agreements" : "My agreements"}
        subtitle={state.educatorPublicProfile.displayName + " · Commercial practice"}
        actions={
          <Inline>
            <Button variant="outline" onClick={() => go(operator ? routes.faculty.path : routes.practice.path)}>
              {operator ? "Faculty directory" : "My practice"}
            </Button>
            <Button
              variant="outline"
              onClick={() => go(operator ? routes.educatorAgreements.path : routes.siteAgreements.path)}
            >
              {operator ? "Open educator view" : "Open site view"}
            </Button>
          </Inline>
        }
      />
      <Stack gap="relaxed">
        <Notice>
          Fictional reference demonstration. All offers, payments and settlements are browser-local simulations; no
          legal contract or real payment is created.
        </Notice>
        {operator && (
          <Field label="Host site">
            <Select
              value={site}
              onChange={(event) => setSite(event.target.value === "east-bay" ? "east-bay" : "center")}
            >
              {practiceSites.map((id) => (
                <option key={id} value={id}>
                  {siteLabel(id)}
                </option>
              ))}
            </Select>
          </Field>
        )}
        {!earnings && (
          <>
            <Grid columns={2}>
              {(operator ? [site] : practiceSites).map((id) => {
                const current = activeAgreement(practice, id);
                return (
                  <Panel key={id} title={siteLabel(id)} description="Current accepted terms">
                    <Stack>
                      <RecordFacts
                        items={[
                          { label: "Faculty relationship", value: practice.affiliations[id] },
                          {
                            label: "Commercial model",
                            value: current ? agreementLabel(current.model) : "No agreement",
                          },
                          { label: "Terms", value: current ? agreementTerms(current) : "Free community classes only" },
                          { label: "Agreement reference", value: current?.id ?? "Not assigned" },
                        ]}
                      />
                    </Stack>
                  </Panel>
                );
              })}
            </Grid>
            <DirectoryTable
              label="Agreement history"
              caption="Proposed and accepted commercial terms"
              rows={practice.agreements.filter((item) => !operator || item.site === site)}
              rowKey={(row) => row.id}
              columns={[
                { id: "id", title: "Agreement", render: (row) => row.id },
                { id: "site", title: "Host site", render: (row) => siteLabel(row.site) },
                { id: "model", title: "Model", render: (row) => agreementLabel(row.model) },
                { id: "terms", title: "Terms", render: (row) => agreementTerms(row) },
                {
                  id: "status",
                  title: "Status",
                  render: (row) => (
                    <StatusBadge tone={row.status === "offered" ? "info" : "success"}>
                      {row.status === "offered"
                        ? "Awaiting acceptance"
                        : activeAgreement(practice, row.site)?.id === row.id
                          ? "Current"
                          : "Historical"}
                    </StatusBadge>
                  ),
                },
                {
                  id: "action",
                  title: "Action",
                  render: (row) =>
                    !operator && row.status === "offered" ? (
                      <Button onClick={() => setConfirm({ kind: "accept", id: row.id })}>Review and accept</Button>
                    ) : null,
                },
              ]}
            />
            {operator && (
              <Panel
                title="Propose commercial terms"
                description="New terms require educator acceptance. Previously published classes retain their original agreement."
              >
                <Stack>
                  {agreement && <Typography as="p">Current terms: {agreementTerms(agreement)}</Typography>}
                  <Grid columns={2}>
                    <Field label="Commercial model">
                      <Select
                        value={model}
                        onChange={(event) => {
                          const selected = agreementModels.find((item) => item.id === event.target.value);
                          if (!selected) return;
                          setModel(selected.id);
                          setAmount(selected.id === "revenue-share" ? "30" : selected.id === "community" ? "0" : "250");
                        }}
                      >
                        {agreementModels.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    {model !== "community" && (
                      <Field label={model === "revenue-share" ? "Site revenue share (%)" : "Amount per class (USD)"}>
                        <Input
                          type="number"
                          min={model === "revenue-share" ? 0 : 1}
                          max={model === "revenue-share" ? 100 : 10000}
                          step={1}
                          value={amount}
                          onChange={(event) => setAmount(event.target.value)}
                        />
                      </Field>
                    )}
                  </Grid>
                  {practice.affiliations[site] !== "active" && (
                    <Notice>Activate the faculty affiliation before proposing terms.</Notice>
                  )}
                  {pending && <Notice>An offered agreement is awaiting educator acceptance.</Notice>}
                  <Inline>
                    <Button
                      disabled={!canOffer}
                      onClick={() => update({ ...state, practice: offerAgreement(practice, site, model, value) })}
                    >
                      Send agreement offer
                    </Button>
                    <Button variant="outline" onClick={() => go(routes.educatorAgreements.path)}>
                      Open educator agreements
                    </Button>
                  </Inline>
                </Stack>
              </Panel>
            )}
          </>
        )}
        {earnings && (
          <Panel title="Professional services" description="Separate from class tuition and curriculum licenses.">
            <Stack>
              <RecordFacts
                items={[
                  {
                    label: "Active engagement pipeline (not earned)",
                    value: money(professionalTotals(state.professional).pipeline),
                  },
                  { label: "Delivered engagements", value: String(professionalTotals(state.professional).delivered) },
                  {
                    label: "Simulated settled service fees",
                    value: money(professionalTotals(state.professional).settled),
                  },
                ]}
              />
              <Button variant="outline" onClick={() => go(routes.educatorServices.path)}>
                Manage professional engagements
              </Button>
            </Stack>
          </Panel>
        )}
        {earnings && (
          <Panel
            title="Curriculum licensing"
            description="Separate from teaching tuition; all transactions are simulated."
          >
            <Stack>
              <RecordFacts
                items={[
                  { label: "Licenses acquired", value: String(licensingTotals(state.licensing).acquired) },
                  {
                    label: "Simulated license fees collected",
                    value: money(licensingTotals(state.licensing).collected),
                  },
                  { label: "Simulated license fees settled", value: money(licensingTotals(state.licensing).settled) },
                ]}
              />
              <Button variant="outline" onClick={() => go(routes.publisherLicensing.path)}>
                View license history
              </Button>
            </Stack>
          </Panel>
        )}
        {(earnings || operator) && (
          <>
            <Grid columns={4}>
              {[
                ["Simulated tuition collected", money(collected)],
                ["Simulated educator payout", money(payout)],
                ["Simulated site settlement", money(siteTotal)],
                ["Full-capacity educator outlook", money(projected)],
              ].map(([label, amount]) => (
                <Panel key={label} title={label}>
                  <Typography variant="metric">{amount}</Typography>
                </Panel>
              ))}
            </Grid>
            <Panel
              title="Class revenue outlook"
              description="Forecast assumes full capacity. Contracted or sponsored compensation is conditional and not counted as tuition or confirmed income."
            >
              <DirectoryTable
                label="Class revenue outlook"
                caption="Illustrative revenue allocation by pinned agreement"
                rows={published}
                rowKey={(row) => row.id}
                columns={[
                  {
                    id: "class",
                    title: "Class",
                    render: (row) => (
                      <Button
                        variant="ghost"
                        onClick={() => go(educatorClassPath(row.id, operator ? "record" : "delivery"))}
                      >
                        {row.title}
                      </Button>
                    ),
                  },
                  {
                    id: "agreement",
                    title: "Agreement",
                    render: (row) => {
                      const terms = pinnedAgreement(practice, row);
                      return terms ? agreementLabel(terms.model) : "None";
                    },
                  },
                  { id: "gross", title: "Gross tuition", render: (row) => money(forecast(practice, row).gross) },
                  { id: "site", title: "Site share / rent", render: (row) => money(forecast(practice, row).site) },
                  { id: "net", title: "Educator outlook", render: (row) => money(forecast(practice, row).educator) },
                  {
                    id: "conditional",
                    title: "Conditional compensation",
                    render: (row) => money(forecast(practice, row).conditional),
                  },
                ]}
              />
            </Panel>
            <Panel
              title="Simulated payments and settlements"
              description="Only simulated collected tuition can be settled. Fixed compensation remains unconfirmed."
            >
              <DirectoryTable
                label="Simulated payment ledger"
                caption="Synthetic learner payments, allocation and payout state"
                rows={paid}
                rowKey={(row) => row.id}
                columns={[
                  { id: "class", title: "Class", render: (row) => row.title },
                  { id: "paid", title: "Collected", render: (row) => money(row.tuition * 100) },
                  {
                    id: "site",
                    title: "Site allocation",
                    render: (row) => money(allocation(pinnedAgreement(practice, row), row.tuition * 100).site),
                  },
                  {
                    id: "net",
                    title: "Educator allocation",
                    render: (row) => money(allocation(pinnedAgreement(practice, row), row.tuition * 100).educator),
                  },
                  {
                    id: "status",
                    title: "Status",
                    render: (row) => (
                      <StatusBadge tone={row.payment === "settled" ? "success" : "info"}>
                        {row.payment === "settled" ? "Settled (simulated)" : "Collected (simulated)"}
                      </StatusBadge>
                    ),
                  },
                  {
                    id: "action",
                    title: "Action",
                    render: (row) =>
                      operator && row.payment === "collected" ? (
                        <Button
                          disabled={!canSettle(practice, row)}
                          onClick={() => setConfirm({ kind: "settle", id: row.id })}
                        >
                          Review settlement
                        </Button>
                      ) : null,
                  },
                ]}
              />
              {paid.some((item) => item.payment === "collected" && !canSettle(practice, item)) && (
                <Notice>
                  Some facility charges exceed collected tuition. Settlement is blocked until sufficient funds are
                  available; no payout is inferred.
                </Notice>
              )}
            </Panel>
          </>
        )}
      </Stack>
      <ActionDialog
        open={confirm !== null}
        title={confirm?.kind === "settle" ? "Confirm simulated settlement" : "Accept faculty agreement"}
        description={
          pendingAgreement
            ? siteLabel(pendingAgreement.site) +
              " · " +
              agreementTerms(pendingAgreement) +
              ". New proposals will use these terms."
            : settlement
              ? "Record fictional allocations of " +
                money(settlement.site) +
                " to the site and " +
                money(settlement.educator) +
                " to the educator. No funds are transferred."
              : "This action is no longer available."
        }
        confirmLabel={confirm?.kind === "settle" ? "Record simulated settlement" : "Accept agreement"}
        confirmDisabled={!pendingAgreement && !settlement}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return;
          update({
            ...state,
            practice:
              confirm.kind === "accept" ? acceptAgreement(practice, confirm.id) : settlePayment(practice, confirm.id),
          });
          setConfirm(null);
        }}
      />
    </PageFrame>
  );
}
