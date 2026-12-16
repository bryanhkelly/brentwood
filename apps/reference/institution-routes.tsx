import { NotFoundPage } from "@becomuna/brentwood";
import { AdminExperience, type AdminKind } from "./admin";
import { CatalogExperience } from "./catalog";
import { EnrollmentPolicy } from "./enrollment-policy";
import type { InstitutionAuthority } from "./institution-state";
import { homeFor, type Persona } from "./persona";
import type { AccountValues } from "./personal-account";
import { ProgramClassSetup } from "./program-class-setup";
import { ProgramCreateSetup } from "./program-create-setup";
import { navigate } from "./reference-navigation";
import { enrollmentPath, routes, type resolveRoute } from "./routes";
import { InstitutionalSettings } from "./settings";
import { SiteOperations } from "./site-operations";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

const adminKinds = [
  "registrar",
  "siteHome",
  "organizations",
  "organization",
  "people",
  "site",
  "programs",
  "program",
  "deployments",
  "deployment",
  "classes",
  "classRecord",
  "enrollment",
  "registration",
] as const;

export function ownsAdminRoute(route: Route) {
  return adminKinds.some((kind) => kind === route.kind);
}

export function ownsInstitutionOperationsRoute(route: Route) {
  return (
    route.kind === "fieldTrips" ||
    route.kind === "schoolYears" ||
    route.kind === "goLinks" ||
    route.kind === "enrichment" ||
    route.kind === "workflows" ||
    route.kind === "catalog"
  );
}

/** Route composition only: the shell supplies the effective institutional authority. */
export function renderInstitutionRoute({
  route,
  state,
  update,
  path,
  epoch,
  authority,
  activeRole,
  accountValues,
  saveAccountValues,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  path: string;
  epoch: number;
  authority: InstitutionAuthority;
  activeRole: Persona;
  accountValues: AccountValues;
  saveAccountValues: (values: AccountValues) => void;
}) {
  if (route.kind === "programs" && route.create) {
    return (
      <ProgramCreateSetup
        state={state}
        update={update}
        go={navigate}
        organizations={state.institutions.organizations.filter(
          (row) => row.status === "active" && authority.manages(row.id),
        )}
      />
    );
  } else if (ownsAdminRoute(route)) {
    return (
      <AdminExperience
        key={path + epoch}
        authority={authority}
        kind={route.kind as AdminKind}
        recordId={"recordId" in route ? route.recordId : undefined}
        initialCreate={"create" in route && route.create}
        siteTab={"tab" in route ? route.tab : undefined}
        recordPath={path}
        workspace={activeRole === "siteHome" ? "siteHome" : "registrar"}
        initialReview={
          route.kind === "enrollment" &&
          "review" in route &&
          (route.review === "applicant" || route.review === "demo-after-school")
            ? route.review
            : undefined
        }
        state={state}
        update={update}
        go={navigate}
        showGuidanceChecklist={accountValues.guidanceLevel === "Enhanced" && accountValues.guidanceChecklist !== "Hide"}
        onDismissGuidance={() => saveAccountValues({ ...accountValues, guidanceChecklist: "Hide" })}
        peopleConfiguration={
          accountValues[route.kind === "people" ? "peopleConfiguration" : route.kind + "DirectoryConfiguration"]
        }
        onPeopleConfigurationChange={(value) =>
          saveAccountValues({
            ...accountValues,
            [route.kind === "people" ? "peopleConfiguration" : route.kind + "DirectoryConfiguration"]: value,
          })
        }
      />
    );
  } else if (
    route.kind === "fieldTrips" ||
    route.kind === "schoolYears" ||
    route.kind === "goLinks" ||
    route.kind === "enrichment" ||
    route.kind === "workflows"
  ) {
    return (
      <SiteOperations
        key={path + epoch}
        kind={route.kind}
        setup={route.kind === "schoolYears" && route.setup}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "catalog") {
    return route.setup ? (
      <ProgramClassSetup
        key={epoch}
        manages={authority.manages}
        programId={"programId" in route ? route.programId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    ) : (
      <CatalogExperience key={epoch} state={state} update={update} go={navigate} />
    );
  } else if (route.kind === "settings") {
    return <InstitutionalSettings key={epoch} state={state} update={update} />;
  } else if (route.kind === "enrollmentPolicy") {
    return activeRole === "registrar" || activeRole === "siteHome" ? (
      <EnrollmentPolicy
        key={activeRole + path}
        state={state}
        setup={route.setup}
        update={update}
        go={navigate}
        returnPath={activeRole === "siteHome" ? enrollmentPath("siteHome") : routes.enrollment.path}
      />
    ) : (
      <NotFoundPage
        message="Enrollment configuration is unavailable in this workspace."
        onReturn={() => navigate(homeFor(activeRole))}
      />
    );
  }
  return undefined;
}
