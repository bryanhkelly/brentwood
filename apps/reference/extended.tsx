import { ExecutiveDashboard } from "../../src/reference/fixtures/executive-dashboard-example";
import { GeographicExample } from "../../src/reference/fixtures/geographic-reporting-example";
import { InstitutionalReport } from "../../src/reference/fixtures/institutional-reporting-example";
import { OperationalReporting } from "../../src/reference/fixtures/operational-examples";
import { ReportExample } from "../../src/reference/fixtures/analytical-report-example";
import { CourseExample } from "../../src/reference/fixtures/course-profile-page-example";
import { StudyGroupExample } from "../../src/reference/fixtures/study-group-profile-page-example";
import { routes } from "./routes";
import { CollaborationExample } from "../../src/reference/fixtures/collaboration-example";

import { AccountLifecycle } from "../../src/reference/fixtures/account-example";
import { AccountHelpRoute } from "./document-routes";

import { ClassroomDisplayExample } from "../../src/reference/fixtures/facilitated-learning-example";

import { ClassificationExample, RelationshipsExample } from "../../src/reference/fixtures/relationship-example";

import type { ReactElement } from "react";

/** Context the shell passes to every extended page; pages use only what they need. */
export type ExtendedPageProps = { awaitingGuardianPermission: boolean };

const pages = {
  relationships: () => <RelationshipsExample />,
  classification: () => <ClassificationExample />,
  display: () => <ClassroomDisplayExample />,
  accountAccess: () => <AccountLifecycle />,
  accountHelp: () => <AccountHelpRoute />,
  intelligence: () => <ExecutiveDashboard embedded />,
  geography: () => <GeographicExample />,
  funding: () => <InstitutionalReport kind="funding" embedded />,
  impact: () => <InstitutionalReport kind="impact" embedded />,
  reports: () => <OperationalReporting />,
  analysis: () => <ReportExample />,
  course: () => <CourseExample />,
  studyGroup: ({ awaitingGuardianPermission }: ExtendedPageProps) => (
    <StudyGroupExample instructorHref="#/people/teacher" awaitingGuardianPermission={awaitingGuardianPermission} />
  ),
  groups: ({ awaitingGuardianPermission }: ExtendedPageProps) => (
    <CollaborationExample
      kind="groups"
      groupHref={"#" + routes.studyGroup.path}
      instructorHref="#/people/teacher"
      awaitingGuardianPermission={awaitingGuardianPermission}
    />
  ),
};

export const extendedPages: Record<keyof typeof pages, (props: ExtendedPageProps) => ReactElement> = pages;
