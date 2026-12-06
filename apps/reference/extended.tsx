import { ExecutiveDashboard } from "../../src/reference/fixtures/executive-dashboard-example";
import { GeographicExample } from "../../src/reference/fixtures/geographic-reporting-example";
import { InstitutionalReport } from "../../src/reference/fixtures/institutional-reporting-example";
import {
  OperationalReporting,
  PlatformAdministration,
  CampaignOperations,
  ProfessionalServices,
} from "../../src/reference/fixtures/operational-examples";
import { ReportExample } from "../../src/reference/fixtures/analytical-report-example";
import { AssistantExample } from "../../src/reference/fixtures/assistant-workspace-example";
import { Editor } from "../../src/reference/fixtures/editor-studio-example";
import { LearningWorkspace } from "../../src/reference/fixtures/instructional-workspace-example";
import { ScoringExample } from "../../src/reference/fixtures/assessment-scoring-page-example";
import { CourseExample } from "../../src/reference/fixtures/course-profile-page-example";
import { StudyGroupExample } from "../../src/reference/fixtures/study-group-profile-page-example";
import { ProfessionalExample } from "../../src/reference/fixtures/professional-profile-page-example";
import { CollaborationExample } from "../../src/reference/fixtures/collaboration-example";

import { AttendanceExample } from "../../src/reference/fixtures/attendance-example";
import { AccountLifecycle } from "../../src/reference/fixtures/account-example";

import { Billing } from "../../src/reference/fixtures/billing-example";
import { Purchase } from "../../src/reference/fixtures/purchase-example";

import {
  FacilitatorSessionExample,
  ClassroomDisplayExample,
} from "../../src/reference/fixtures/facilitated-learning-example";

import { ClassificationExample, RelationshipsExample } from "../../src/reference/fixtures/relationship-example";

export const extendedPages = {
  relationships: () => <RelationshipsExample />,
  classification: () => <ClassificationExample />,
  session: () => <FacilitatorSessionExample />,
  display: () => <ClassroomDisplayExample />,
  purchase: () => <Purchase />,
  procurement: () => <Purchase organization />,
  billing: () => <Billing />,
  staffAttendance: () => <AttendanceExample />,
  account: () => <AccountLifecycle />,
  intelligence: () => <ExecutiveDashboard embedded />,
  geography: () => <GeographicExample />,
  funding: () => <InstitutionalReport kind="funding" embedded />,
  impact: () => <InstitutionalReport kind="impact" embedded />,
  reports: () => <OperationalReporting />,
  analysis: () => <ReportExample />,
  platform: () => <PlatformAdministration />,
  campaigns: () => <CampaignOperations />,
  services: () => <ProfessionalServices />,
  assistant: () => <AssistantExample />,
  curriculum: () => <Editor />,
  connect: () => <LearningWorkspace />,
  scoring: () => <ScoringExample />,
  course: () => <CourseExample />,
  studyGroup: () => <StudyGroupExample />,
  professional: () => <ProfessionalExample />,
  conferences: () => <CollaborationExample kind="conferences" />,
  groups: () => <CollaborationExample kind="groups" />,
  events: () => <CollaborationExample kind="events" />,
} as const;
