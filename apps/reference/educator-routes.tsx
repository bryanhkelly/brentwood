import { CurriculumExperience } from "./curriculum";
import { EducatorExperience } from "./educator";
import { EducatorCommerce } from "./educator-commerce";
import { EducatorDelivery, EducatorRegistration } from "./educator-delivery";
import { LicensingExperience, CurriculumPurchase } from "./licensing";
import { OpportunityExperience } from "./opportunities";
import { ProfessionalPractice } from "./professional-practice";
import { navigate } from "./reference-navigation";
import type { resolveRoute } from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set<string>([
  "educatorServices",
  "serviceDiscovery",
  "serviceEngagement",
  "educatorDelivery",
  "educatorRegistration",
  "educatorCurriculum",
  "educatorCurriculumDetail",
  "networkOpportunities",
  "siteOpportunities",
  "educatorOpportunities",
  "opportunityDetail",
  "curriculumPurchase",
  "curriculumMarketplace",
  "curriculumListing",
  "publisherLicensing",
  "siteLicensing",
  "educatorAgreements",
  "siteAgreements",
  "educatorEarnings",
  "practice",
  "affiliations",
  "offerings",
  "faculty",
  "facultyReview",
  "entrepreneurClass",
]);

export function ownsEducatorRoute(route: Route) {
  return kinds.has(route.kind);
}

/** Educator and marketplace presentation; authorization stays with the shell. */
export function renderEducatorRoute({
  route,
  state,
  update,
  path,
  epoch,
  managesSite,
  paneSize,
  onPaneSizeChange,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  path: string;
  epoch: number;
  managesSite: (siteId: string) => boolean;
  paneSize: "compact" | "standard" | "wide";
  onPaneSizeChange: (size: "compact" | "standard" | "wide") => void;
}) {
  if (route.kind === "educatorServices" || route.kind === "serviceDiscovery" || route.kind === "serviceEngagement") {
    return (
      <ProfessionalPractice
        key={path + epoch}
        provider={route.kind === "educatorServices" || (route.kind === "serviceEngagement" && route.provider)}
        id={route.kind === "serviceEngagement" ? route.engagementId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "educatorDelivery") {
    return (
      <EducatorDelivery
        key={route.offeringId + epoch}
        id={route.offeringId}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "educatorRegistration") {
    return <EducatorRegistration id={route.offeringId} state={state} update={update} go={navigate} />;
  } else if (route.kind === "educatorCurriculum" || route.kind === "educatorCurriculumDetail") {
    return (
      <CurriculumExperience
        paneSize={paneSize}
        onPaneSizeChange={onPaneSizeChange}
        key={route.kind + epoch}
        educator
        id={route.kind === "educatorCurriculumDetail" ? route.courseId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (
    route.kind === "networkOpportunities" ||
    route.kind === "siteOpportunities" ||
    route.kind === "educatorOpportunities" ||
    route.kind === "opportunityDetail"
  ) {
    return (
      <OpportunityExperience
        key={path + epoch}
        kind={route.kind}
        id={route.kind === "opportunityDetail" ? route.opportunityId : undefined}
        initialSite={route.kind === "opportunityDetail" ? route.siteId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "curriculumPurchase") {
    return (
      <CurriculumPurchase
        key={path + epoch}
        id={route.listingId}
        site={route.siteId}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (
    route.kind === "curriculumMarketplace" ||
    route.kind === "curriculumListing" ||
    route.kind === "publisherLicensing" ||
    route.kind === "siteLicensing"
  ) {
    return (
      <LicensingExperience
        key={path + epoch}
        kind={route.kind}
        id={route.kind === "curriculumListing" ? route.listingId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (
    route.kind === "educatorAgreements" ||
    route.kind === "siteAgreements" ||
    route.kind === "educatorEarnings"
  ) {
    return <EducatorCommerce key={route.kind + epoch} kind={route.kind} state={state} update={update} go={navigate} />;
  } else if (
    route.kind === "practice" ||
    route.kind === "affiliations" ||
    route.kind === "offerings" ||
    route.kind === "faculty" ||
    route.kind === "facultyReview" ||
    route.kind === "entrepreneurClass"
  ) {
    return (
      <EducatorExperience
        key={path + epoch}
        kind={route.kind}
        id={route.kind === "entrepreneurClass" ? route.offeringId : undefined}
        managesSite={managesSite}
        state={state}
        update={update}
        go={navigate}
      />
    );
  }
  return undefined;
}
