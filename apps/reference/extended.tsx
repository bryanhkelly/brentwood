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

import { ClassroomDisplayExample } from "../../src/reference/fixtures/facilitated-learning-example";

import { ClassificationExample, RelationshipsExample } from "../../src/reference/fixtures/relationship-example";

export const extendedPages = {
  relationships: () => <RelationshipsExample />,
  classification: () => <ClassificationExample />,
  display: () => <ClassroomDisplayExample />,
  accountAccess: () => <AccountLifecycle />,
  intelligence: () => <ExecutiveDashboard embedded />,
  geography: () => <GeographicExample />,
  funding: () => <InstitutionalReport kind="funding" embedded />,
  impact: () => <InstitutionalReport kind="impact" embedded />,
  reports: () => <OperationalReporting />,
  analysis: () => <ReportExample />,
  course: () => <CourseExample />,
  studyGroup: () => <StudyGroupExample instructorHref="#/people/teacher" />,
  groups: () => (
    <CollaborationExample kind="groups" groupHref={"#" + routes.studyGroup.path} instructorHref="#/people/teacher" />
  ),
} as const;
