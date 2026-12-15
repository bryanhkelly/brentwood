import { useState } from "react";
import {
  ActionDialog,
  Button,
  DirectoryPage,
  DirectoryTable,
  Field,
  Grid,
  Inline,
  Input,
  Link,
  InstitutionalPurchasingPage,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  Select,
  Stack,
  StatusBadge,
  Textarea,
  Typography,
} from "@becomuna/brentwood";
import { money, type PracticeSite, practiceSitesIn } from "./educator-state";
import {
  submitLicenseOrder,
  allocateLicensePayment,
  fulfillLicenseOrder,
  licenseOrderFor,
  licenseForListing,
  licensingCourses,
  licensingTotals,
  listCurriculum,
  licensePins,
  pinLicensedCurriculum,
  settleLicense,
  withdrawListing,
} from "./licensing-state";
import { curriculumListingPath, curriculumPurchasePath, routes, staffClassPath } from "./routes";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { siteLabel, type PilotState } from "./state";

export function LicensingExperience({
  kind,
  id,
  state,
  update,
  go,
}: {
  kind: "curriculumMarketplace" | "curriculumListing" | "publisherLicensing" | "siteLicensing";
  id?: string;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [site, setSite] = useState<PracticeSite>("center");
  const [courseId, setCourseId] = useState("ai-business-curriculum");
  const [version, setVersion] = useState("");
  const [price, setPrice] = useState("250");
  const [description, setDescription] = useState(
    "Practical, reusable instruction for adult learners and small business owners.",
  );
  const [confirm, setConfirm] = useState<{ kind: "withdraw" | "settle" | "pin"; id: string } | null>(null);
  const [pinClassId, setPinClassId] = useState("");
  const licensing = state.licensing;
  /** Classes held at a site, which its licenses may supplement: the pilot at the center, and Program Classes. */
  const classesAt = (siteId: string) => [
    ...(siteId === "center" ? [{ id: pilotClass.id, title: pilotClass.title }] : []),
    ...state.programPlans.flatMap((plan) =>
      plan.classRecord && (plan.classRecord.deployment.site ?? "center") === siteId
        ? [{ id: plan.id, title: plan.title }]
        : [],
    ),
  ];
  const classSite = (classId: string) => {
    if (classId === pilotClass.id) return "center";
    const record = state.programPlans.find((plan) => plan.id === classId)?.classRecord;
    return record ? (record.deployment.site ?? "center") : undefined;
  };
  const classTitle = (classId: string) =>
    classId === pilotClass.id
      ? pilotClass.title
      : (state.programPlans.find((plan) => plan.id === classId)?.title ?? "");
  const courses = licensingCourses(state.educatorCurriculum, state.educatorAuthoredCourses);
  const course = courses.find((item) => item.id === courseId);
  const chosenVersion = Number(version || course?.curriculum.published || 0);
  const publisher = kind === "publisherLicensing";
  const siteLibrary = kind === "siteLicensing";
  const detail = licensing.listings.find((item) => item.id === id);
  const practiceSiteLabel = (key: PracticeSite) => siteLabel(state, key);
  const siteFilter = (
    <Field label="Host site">
      <Select value={site} onChange={(event) => setSite(event.target.value)}>
        {practiceSitesIn(state.institutions).map((key) => (
          <option key={key} value={key}>
            {practiceSiteLabel(key)}
          </option>
        ))}
      </Select>
    </Field>
  );
  const totals = licensingTotals(licensing, publisher ? undefined : site);
  const listingRows = licensing.listings.filter(
    (item) =>
      (publisher || item.status === "listed") &&
      (item.title + " " + item.subject + " " + item.description).toLowerCase().includes(query.toLowerCase()),
  );
  const licenseRows = licensing.licenses.filter((item) => publisher || item.site === site);
  const lookup = (listingId: string) => licensing.listings.find((item) => item.id === listingId);
  const canList =
    course?.curriculum.published === chosenVersion &&
    !!course?.curriculum.versions.some((item) => item.id === chosenVersion) &&
    !!description.trim() &&
    !!price.trim() &&
    Number.isSafeInteger(Number(price)) &&
    Number(price) >= 0 &&
    Number(price) <= 10000 &&
    !licensing.listings.some(
      (item) => item.courseId === courseId && item.version === chosenVersion && item.status === "listed",
    );
  const selectedLicense = confirm && licensing.licenses.find((item) => item.id === confirm.id);
  const notice = (
    <Notice>
      License fees, permissions and settlements are recorded here; no payment or legal license is created.
    </Notice>
  );
  const ledger = (
    <DirectoryTable
      label="Curriculum licenses"
      caption="Site-specific rights to a published curriculum version"
      rows={licenseRows}
      rowKey={(row) => row.id}
      columns={[
        {
          id: "course",
          title: "Curriculum",
          render: (row) => {
            const listing = lookup(row.listingId);
            return listing ? (
              <Link variant="entity" href={"#" + curriculumListingPath(listing.id)}>
                {listing.title}
              </Link>
            ) : (
              row.listingId
            );
          },
        },
        { id: "site", title: "Licensed site", render: (row) => practiceSiteLabel(row.site) },
        { id: "version", title: "Version", render: (row) => String(lookup(row.listingId)?.version ?? "") },
        { id: "fee", title: "Fee", render: (row) => money(row.price * 100) },
        {
          id: "status",
          title: "Status",
          render: (row) => (
            <StatusBadge tone="success">{row.status === "settled" ? "Settled (simulated)" : "Licensed"}</StatusBadge>
          ),
        },
        {
          id: "adoption",
          title: "Class adoption",
          render: (row) => licensePins(licensing, row.id).map(classTitle).join(", ") || "Not pinned",
        },
      ]}
      rowActionsPresentation="menu"
      rowActions={[
        {
          id: "open",
          label: "View licensed version",
          allowed: () => true,
          onClick: (row) => go(curriculumListingPath(row.listingId)),
        },
        {
          id: "pin",
          label: "Pin to a Class",
          allowed: (row) =>
            siteLibrary && classesAt(row.site).some((item) => !licensePins(licensing, row.id).includes(item.id)),
          onClick: (row) => {
            setPinClassId(classesAt(row.site).find((item) => !licensePins(licensing, row.id).includes(item.id))!.id);
            setConfirm({ kind: "pin", id: row.id });
          },
        },
        {
          id: "settle",
          label: "Simulate settlement",
          allowed: (row) => publisher && row.price > 0 && row.status === "acquired",
          onClick: (row) => setConfirm({ kind: "settle", id: row.id }),
        },
      ]}
    />
  );
  const dialog = (
    <ActionDialog
      open={confirm !== null}
      title={
        confirm?.kind === "withdraw"
          ? "Withdraw listing"
          : confirm?.kind === "pin"
            ? "Pin licensed curriculum"
            : "Simulate license settlement"
      }
      description={
        confirm?.kind === "withdraw"
          ? "Remove this listing from discovery. Existing licenses and class pins remain intact."
          : confirm?.kind === "pin"
            ? "Add this licensed version as supplemental material to a Class at the licensed site. The Class's own curriculum stays unchanged."
            : selectedLicense
              ? "Record a publisher settlement of " +
                money(selectedLicense.price * 100) +
                ". No funds will be transferred."
              : "Review the selected action."
      }
      confirmLabel={
        confirm?.kind === "withdraw"
          ? "Withdraw listing"
          : confirm?.kind === "pin"
            ? "Pin curriculum"
            : "Record simulated settlement"
      }
      onClose={() => setConfirm(null)}
      onConfirm={() => {
        if (!confirm) return;
        const next =
          confirm.kind === "withdraw"
            ? withdrawListing(licensing, confirm.id)
            : confirm.kind === "pin"
              ? pinLicensedCurriculum(licensing, confirm.id, pinClassId, classSite(pinClassId))
              : settleLicense(licensing, confirm.id);
        update({ ...state, licensing: next });
        setConfirm(null);
      }}
    >
      {confirm?.kind === "pin" && selectedLicense && (
        <Field label="Class" description="Classes at the licensed site.">
          <Select value={pinClassId} onChange={(event) => setPinClassId(event.target.value)}>
            {classesAt(selectedLicense.site)
              .filter((item) => !licensePins(licensing, selectedLicense.id).includes(item.id))
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
          </Select>
        </Field>
      )}
    </ActionDialog>
  );
  if (kind === "curriculumListing") {
    if (!detail)
      return (
        <PageFrame>
          <PageHeader title="Curriculum unavailable" />
          <Notice>Listing not found.</Notice>
          <Button onClick={() => go(routes.curriculumMarketplace.path)}>Marketplace</Button>
        </PageFrame>
      );
    const licensed = licenseForListing(licensing, detail, site);
    const versionItems =
      courses
        .find((item) => item.id === detail.courseId)
        ?.curriculum.versions.find((item) => item.id === detail.version)?.items ?? [];
    return (
      <PageFrame width="wide">
        <PageHeader
          title={detail.title}
          subtitle={state.educatorPublicProfile.displayName + " · " + detail.subject}
          actions={
            <Button variant="outline" onClick={() => go(routes.curriculumMarketplace.path)}>
              Back to marketplace
            </Button>
          }
        />
        <Stack gap="relaxed">
          {notice}
          {siteFilter}
          <Grid columns={2}>
            <Panel title="About this curriculum">
              <Stack>
                <Typography as="p">{detail.description}</Typography>
                <RecordFacts
                  items={[
                    { label: "Published version", value: String(detail.version) },
                    { label: "Content items", value: String(versionItems.length) },
                    { label: "Publisher", value: state.educatorPublicProfile.displayName },
                    { label: "Availability", value: detail.status === "listed" ? "Available" : "Withdrawn" },
                  ]}
                />
              </Stack>
            </Panel>
            <Panel
              title="Site license"
              description="One-time fee for this published version, for instructional use at the selected site. No ownership transfer or redistribution rights."
            >
              <Stack>
                <Typography variant="metric">{money(detail.price * 100)}</Typography>
                {licensed ? (
                  <Notice tone="success">This site already holds a license for this version.</Notice>
                ) : (
                  <Button
                    disabled={detail.status !== "listed"}
                    onClick={() => go(curriculumPurchasePath(detail.id, site))}
                  >
                    Acquire site license
                  </Button>
                )}
                <Button variant="outline" onClick={() => go(routes.siteLicensing.path)}>
                  Licensed curriculum
                </Button>
              </Stack>
            </Panel>
          </Grid>
          <Panel
            title={licensed ? "Licensed content" : "Curriculum outline"}
            description={
              licensed
                ? "Read-only published material"
                : "Content titles only. Acquire a license to view instructional material."
            }
          >
            <Stack>
              {versionItems.map((item) => (
                <Panel
                  key={item.id}
                  title={item.title}
                  description={item.kind === "assessment" ? "Assessment" : "Instruction"}
                >
                  {licensed && <Typography as="p">{item.body}</Typography>}
                </Panel>
              ))}
            </Stack>
          </Panel>
        </Stack>
        {dialog}
      </PageFrame>
    );
  }
  if (siteLibrary) {
    return (
      <PageFrame width="wide">
        <PageHeader
          title="Licensed curriculum"
          subtitle="Review site rights, pinned versions and instructional adoption."
          actions={<Button onClick={() => go(routes.curriculumMarketplace.path)}>Browse marketplace</Button>}
        />
        <Stack gap="relaxed">
          {notice}
          {siteFilter}
          <RecordFacts
            items={[
              { label: "Site licenses", value: String(totals.acquired) },
              { label: "Simulated license expenditure", value: money(totals.collected) },
            ]}
          />
          <Panel title="Procurement orders">
            <DirectoryTable
              label="Site procurement orders"
              caption="Pinned purchase commitments and fulfillment"
              rows={(licensing.orders ?? []).filter((row) => row.site === site)}
              rowKey={(row) => row.id}
              columns={[
                { id: "order", title: "Order", render: (row) => row.id },
                {
                  id: "curriculum",
                  title: "Curriculum",
                  render: (row) => lookup(row.listingId)?.title ?? row.listingId,
                },
                { id: "amount", title: "Amount", render: (row) => money(row.amountCents) },
                { id: "state", title: "State", render: (row) => row.status },
              ]}
              rowActionsPresentation="menu"
              rowActions={[
                {
                  id: "open",
                  label: "Review procurement order",
                  allowed: () => true,
                  onClick: (row) => go(curriculumPurchasePath(row.listingId, row.site)),
                },
              ]}
            />
          </Panel>
          {ledger}
          {(() => {
            // The Classes at this site that adopted licensed supplements.
            const adopted = classesAt(site).filter((item) =>
              licensing.classPins.some(
                (pin) =>
                  pin.classId === item.id &&
                  licensing.licenses.some((license) => license.id === pin.licenseId && license.site === site),
              ),
            );
            return adopted.length ? (
              <Panel
                title="Class adoption"
                description="Licensed supplemental content appears in each Class's curriculum for its instructor and learners."
              >
                <Inline>
                  {adopted.map((item) => (
                    <Button
                      key={item.id}
                      variant="outline"
                      onClick={() =>
                        go(
                          item.id === pilotClass.id
                            ? staffClassPath(pilotClass.id, "instructor")
                            : routes.programs.path + "?program=" + item.id,
                        )
                      }
                    >
                      {item.title}
                    </Button>
                  ))}
                </Inline>
              </Panel>
            ) : null;
          })()}
        </Stack>
        {dialog}
      </PageFrame>
    );
  }
  return (
    <DirectoryPage
      width="wide"
      title={publisher ? "Curriculum licensing" : "Curriculum marketplace"}
      subtitle={
        publisher
          ? "Manage listings, versioned rights and licensing revenue."
          : "Discover published curriculum from independent educators."
      }
      query={query}
      onQueryChange={setQuery}
      filters={publisher ? undefined : siteFilter}
      actions={
        <Inline>
          <Button
            variant="outline"
            onClick={() => go(publisher ? routes.educatorCurriculum.path : routes.siteLicensing.path)}
          >
            {publisher ? "My curriculum" : "Licensed curriculum"}
          </Button>
          <Button
            variant="outline"
            onClick={() => go(publisher ? routes.curriculumMarketplace.path : routes.publisherLicensing.path)}
          >
            {publisher ? "View marketplace" : "Publisher workspace"}
          </Button>
        </Inline>
      }
    >
      <Stack gap="relaxed">
        {notice}
        {publisher && (
          <Grid columns={3}>
            {[
              ["Active listings", String(licensing.listings.filter((item) => item.status === "listed").length)],
              ["Licenses acquired", String(totals.acquired)],
              ["Simulated settled licensing revenue", money(totals.settled)],
            ].map(([label, value]) => (
              <Panel key={label} title={label}>
                <Typography variant="metric">{value}</Typography>
              </Panel>
            ))}
          </Grid>
        )}
        <DirectoryTable
          label="Curriculum marketplace"
          caption="Published curriculum offered for site licensing"
          rows={listingRows}
          rowKey={(row) => row.id}
          columns={[
            {
              id: "title",
              title: "Curriculum",
              render: (row) => (
                <Link variant="entity" href={"#" + curriculumListingPath(row.id)}>
                  {row.title}
                </Link>
              ),
            },
            {
              id: "publisher",
              title: "Publisher",
              render: () => (
                <Link variant="entity" href={"#" + routes.publicEducator.path}>
                  {state.educatorPublicProfile.displayName}
                </Link>
              ),
            },
            { id: "subject", title: "Subject", render: (row) => row.subject },
            { id: "version", title: "Version", render: (row) => String(row.version) },
            { id: "price", title: "Site license", render: (row) => money(row.price * 100) },
            {
              id: "status",
              title: "Status",
              render: (row) => (
                <StatusBadge tone={row.status === "listed" ? "success" : "neutral"}>
                  {publisher ? row.status : licenseForListing(licensing, row, site) ? "Licensed" : "Available"}
                </StatusBadge>
              ),
            },
          ]}
          rowActionsPresentation="menu"
          rowActions={[
            {
              id: "open",
              label: "View listing",
              allowed: () => true,
              onClick: (row) => go(curriculumListingPath(row.id)),
            },
            {
              id: "withdraw",
              label: "Withdraw listing",
              allowed: (row) => publisher && row.status === "listed",
              onClick: (row) => setConfirm({ kind: "withdraw", id: row.id }),
            },
          ]}
        />
        {publisher && (
          <>
            <Panel
              title="List published curriculum"
              description="Select an immutable published version and set a one-time site license fee."
            >
              <Stack>
                <Grid columns={2}>
                  <Field label="Curriculum">
                    <Select
                      value={courseId}
                      onChange={(event) => {
                        setCourseId(event.target.value);
                        setVersion("");
                      }}
                    >
                      {courses.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Published version">
                    <Select value={String(chosenVersion)} onChange={(event) => setVersion(event.target.value)}>
                      {!course?.curriculum.versions.length && <option value="0">No published version</option>}
                      {course?.curriculum.versions.map((item) => (
                        <option key={item.id} value={String(item.id)}>
                          Version {item.id}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Site license fee (USD)">
                    <Input
                      type="number"
                      min={0}
                      max={10000}
                      step={1}
                      value={price}
                      onChange={(event) => setPrice(event.target.value)}
                    />
                  </Field>
                </Grid>
                <Field label="Listing description">
                  <Textarea
                    value={description}
                    maxLength={1000}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </Field>
                <Inline>
                  <Button
                    disabled={!canList}
                    onClick={() =>
                      update({
                        ...state,
                        licensing: listCurriculum(
                          licensing,
                          courses,
                          courseId,
                          chosenVersion,
                          Number(price),
                          description,
                        ),
                      })
                    }
                  >
                    Publish marketplace listing
                  </Button>
                  <Button variant="outline" onClick={() => go(routes.educatorCurriculum.path)}>
                    Manage curriculum
                  </Button>
                </Inline>
              </Stack>
            </Panel>
            <Panel title="License activity" description="Track site acquisitions and settlement history.">
              {ledger}
            </Panel>
          </>
        )}
      </Stack>
      {dialog}
    </DirectoryPage>
  );
}

/** Reuse the existing institutional procurement page for actual reference license acquisition. */
export function CurriculumPurchase({
  id,
  site,
  state,
  update,
  go,
}: {
  id: string;
  site: PracticeSite;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const listing = state.licensing.listings.find((item) => item.id === id);
  const license = listing && licenseForListing(state.licensing, listing, site);
  const order = licenseOrderFor(state.licensing, id, site);
  const [paymentCheck, setPaymentCheck] = useState<string | null>(null);
  if (!listing || (listing.status !== "listed" && !license && !order)) {
    return (
      <PageFrame>
        <PageHeader title="Curriculum unavailable" />
        <Notice>This version is not available for new acquisition.</Notice>
        <Button onClick={() => go(routes.curriculumMarketplace.path)}>Browse marketplace</Button>
      </PageFrame>
    );
  }
  const name = siteLabel(state, site);
  return (
    <InstitutionalPurchasingPage
      organization
      payer={name}
      recipient={name}
      amount={money(listing.price * 100)}
      offering={listing.title}
      release={"Version " + listing.version}
      delivery="Site-specific instructional use; no redistribution"
      subtitle="Order, seller payment allocation and license fulfillment are independent records. Payment processing and legal license issuance are not enabled."
      beneficiary={site}
      beneficiaries={[{ id: site, label: name }]}
      state={license ? "fulfilled" : order?.status === "fulfilled" ? "fulfilled" : (order?.status ?? "review")}
      onBeneficiaryChange={() => {}}
      onSubmitPayment={() => update({ ...state, licensing: submitLicenseOrder(state.licensing, id, site) })}
      onRefreshPayment={() =>
        setPaymentCheck(
          order?.status === "pending"
            ? "Payment status checked: still awaiting seller allocation. Access is fulfilled after allocation."
            : "Payment status checked: payment is allocated.",
        )
      }
      onRefreshAccess={() => {
        if (order) update({ ...state, licensing: fulfillLicenseOrder(state.licensing, order.id, site) });
      }}
      details={
        <>
          {order && (
            <Panel title="Purchase and fulfillment record">
              <Stack>
                {paymentCheck && <Notice>{paymentCheck}</Notice>}
                <RecordFacts
                  items={[
                    { label: "Order", value: order.id },
                    { label: "Buyer and beneficiary", value: name },
                    { label: "Pinned curriculum version", value: String(order.version) },
                    { label: "Amount", value: money(order.amountCents) },
                    {
                      label: "Payment",
                      value:
                        order.status === "pending"
                          ? "Awaiting seller allocation"
                          : order.amountCents === 0
                            ? "Not required"
                            : "Allocated (simulated)",
                    },
                    { label: "License", value: order.licenseId ?? "Not fulfilled" },
                  ]}
                />
                {order.status === "pending" && (
                  <>
                    <Notice>
                      Buyer refresh does not allocate money. The next action simulates the separate seller finance
                      responsibility.
                    </Notice>
                    <Button
                      onClick={() =>
                        update({
                          ...state,
                          licensing: allocateLicensePayment(
                            state.licensing,
                            order.id,
                            "seller-finance",
                            order.amountCents,
                            "demo-payment-" + order.id,
                          ),
                        })
                      }
                    >
                      Record simulated seller payment allocation
                    </Button>
                  </>
                )}
              </Stack>
            </Panel>
          )}
          <Inline>
            <Button variant="outline" onClick={() => go(curriculumListingPath(id))}>
              Return to listing
            </Button>
            <Button variant="outline" onClick={() => go(routes.siteLicensing.path)}>
              Licensed curriculum
            </Button>
          </Inline>
        </>
      }
    />
  );
}
