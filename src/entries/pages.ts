/** Pages: complete product page compositions. Includes canonical pattern, domain, and analytics page compositions.
 * Reusable domain and analytics controls remain on their own layer entries.
 * `scripts/check-component-boundaries.mjs` enforces that every statement here exports a page module. */
import { registerPageStrings } from "../components/ui/page-strings";
registerPageStrings();
export {
  AccountAccessPage,
  type AccountAccessMethod,
  type AccountAccessPageProps,
  type SiteFoundingDraft,
} from "../components/workspace/account-access-page";
export { SiteCreationPage, type SiteCreationPageProps } from "../components/workspace/site-creation-page";
export * from "../components/workspace/documents-page";
export * from "../components/workspace/work-queue-page";
export { DocumentPage, type DocumentPageProps, type DocumentSection } from "../components/workspace/document-page";
export * from "../components/workspace/contextual-report-page";
export * from "../components/workspace/messages-page";
export * from "../components/workspace/meeting-room-page";
export * from "../components/workspace/people-directory-page";
export * from "../components/workspace/my-learning-page";
export * from "../components/workspace/learner-dashboard-page";
export * from "../components/workspace/notifications-page";
export * from "../components/workspace/discovery-page";
export * from "../components/workspace/curriculum-page";
export * from "../components/workspace/catalog-page";
export * from "../components/workspace/launch-workspace-page";
export * from "../components/workspace/website-brand-page";
export * from "../components/workspace/profile-pages";
export * from "../components/workspace/guardian-dashboard-page";
export * from "../components/workspace/site-leader-dashboard-page";
export * from "../components/workspace/teaching-dashboard-page";
export * from "../components/workspace/registrar-dashboard-page";
export * from "../components/workspace/program-administration-page";
export * from "../components/workspace/administrative-record-pages";
export * from "../components/workspace/learner-records-pages";
export * from "../components/workspace/completion-page";
export * from "../components/workspace/collaboration-pages";
export * from "../components/workspace/communications-pages";
export * from "../components/workspace/campaign-detail-page";
export * from "../components/workspace/enrollment-pages";
export * from "../components/workspace/participation-pages";
export * from "../components/workspace/student-care-pages";
export * from "../components/workspace/institutional-settings-page";
export * from "../components/workspace/site-operations-pages";
export * from "../components/workspace/shared-reference-pages";
export * from "../components/workspace/assistant-workspace-page";
export * from "../components/workspace/institutional-relationships-pages";
export * from "../components/workspace/commerce-pages";
export * from "../components/workspace/operational-administration-pages";
export * from "../components/workspace/ask-settings-page";
export * from "../components/workspace/account-settings";
export * from "../components/workspace/account-sessions";
export * from "../components/workspace/conversation-studio";
export * from "../components/workspace/launch-studio-page";
export {
  LaunchApprovalPanel,
  LaunchApprovalsPage,
  type LaunchApprovalAuthorization,
  type LaunchApprovalDecisionDraft,
  type LaunchApprovalWithdrawalDraft,
  type LaunchApprovalItem,
  type LaunchApprovalPanelProps,
  type LaunchApprovalsFilter,
  type LaunchApprovalsPageProps,
  type LaunchApprovalState,
  type LaunchApprovalStatus,
} from "../components/workspace/launch-approval";
export * from "../components/workspace/program-studio-page";
export * from "../components/workspace/class-announcements-page";
export * from "../components/workspace/offering-catalog-page";
export * from "../components/workspace/completion-policy-page";
export * from "../components/workspace/extracted/calendar";
export * from "../components/workspace/extracted/commerce";
export * from "../components/workspace/extracted/reports";
export * from "../components/workspace/extracted/records";
export * from "../components/workspace/extracted/administration";
export * from "../components/workspace/learner-class-page";
export * from "../components/workspace/staff-instruction-pages";
export * from "../components/workspace/intelligence-pages";
export * from "../components/workspace/report-center-page";
export * from "../components/workspace/instruction-evidence-pages";
export * from "../components/workspace/personal-period-summary-page";
export * from "../components/workspace/executive-scorecard-page";
export * from "../components/workspace/product-directories";
export * from "../components/workspace/class-room-panels";
export {
  FacilitatorSessionPage,
  ClassroomDisplayPage,
  ClassroomConnectPage,
  type FacilitatorSessionPageProps,
  type ClassroomDisplayPageProps,
  type ClassroomConnectPageProps,
} from "../components/workspace/facilitated-learning";
