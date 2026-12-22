/** Patterns: reusable compositions, shells, records, directories, forms, workflow and page compositions. Imports core and patterns.
 * `scripts/check-component-boundaries.mjs` enforces that every statement here exports a module of this layer. */
// The complete interface-text dictionary is pattern copy; core components read core strings only.
export { useBrentwood, defaultStrings } from "../components/ui/full-context";
export { FormErrorSummary, type FormErrorItem } from "../components/ui/form-error-summary";
export { UnsavedChangesNotice, UnsavedChangesDialog } from "../components/ui/unsaved-changes";
export * from "../components/workspace/page-frame";
export {
  AccountAccessPage,
  type AccountAccessMethod,
  type AccountAccessPageProps,
  type SiteFoundingDraft,
} from "../components/workspace/account-access-page";
export { SiteCreationPage, type SiteCreationPageProps } from "../components/workspace/site-creation-page";
export { DocumentPage, type DocumentPageProps, type DocumentSection } from "../components/workspace/document-page";
export * from "../components/workspace/workspace-shell";
export * from "../components/workspace/contextual-report-page";
export * from "../components/workspace/directory-bulk-actions";
export * from "../components/workspace/filter-bar";
export * from "../components/workspace/directory-table";
export * from "../components/workspace/people-directory-page";
export * from "../components/workspace/person-inspector";
export * from "../components/workspace/class-inspector";
export * from "../components/workspace/rail-navigation";
export * from "../components/workspace/product-directories";
export * from "../components/workspace/my-learning-page";
export * from "../components/workspace/learner-dashboard-page";
export * from "../components/workspace/notifications-page";
export { CreateAction } from "../components/workspace/create-action";
export * from "../components/workspace/page-navigation";
export * from "../components/workspace/dashboard-layout";
export * from "../components/workspace/workspace-panel";
export * from "../components/workflow/status-timeline";
export * from "../components/workflow/guided-setup-shell";
export * from "../components/workspace/action-footer";
export { Form, useFormValidation, type FormValidation } from "../components/workspace/form";
export { CheckboxField } from "../components/workspace/checkbox-field";
export * from "../components/workspace/action-dialog";
export * from "../components/workspace/guided-experience";
export * from "../components/workspace/guidance-patterns";
export * from "../components/workspace/master-detail-workspace";
export * from "../components/workspace/selection-card";
export * from "../components/workspace/drawer";
export * from "../components/workspace/supplemental-panel";
export * from "../components/workspace/dashboard-widgets";
export * from "../components/workspace/editorial-feature";
export * from "../components/workspace/discovery-page";
export * from "../components/workspace/learning-catalog-cards";
export * from "../components/workspace/record-layout";
export * from "../components/workspace/online-meeting";
export * from "../components/workspace/workspace-link-navigation";
export * from "../components/workspace/product-shell";
export * from "../components/workspace/system-announcement-channel";
export * from "../components/workspace/schedule-week";
export * from "../components/workspace/record-matrix";
export * from "../components/workspace/file-selection-field";
export * from "../components/workspace/document-upload-field";
export * from "../components/workspace/document-register";
export * from "../components/workspace/studio-layout";
export * from "../components/workspace/curriculum-page";
export * from "../components/workspace/catalog-page";
export * from "../components/workspace/launch-workspace-page";
export * from "../components/workspace/outreach-workspace";
export * from "../components/workspace/website-brand-page";
export * from "../components/workspace/calendar-views";
export * from "../components/workspace/entity-picker";
export * from "../components/workspace/action-state";
export * from "../components/workspace/notification-feed";
export * from "../components/workspace/assistant-message";
export * from "../components/workspace/file-uploader";
export * from "../components/workspace/media-image";
export * from "../components/workspace/media-assets";
export * from "../components/workspace/rich-content";
export * from "../components/workspace/formatted-text-field";
export * from "../components/ui/structured-fields";
export * from "../components/workspace/entity-relationships";
export * from "../components/workspace/scheduling-fields";
export * from "../components/workspace/communication-fields";
export * from "../components/workspace/collection-operations";
export * from "../components/workspace/operation-feedback";
export * from "../components/workspace/record-workflow";
export * from "../components/workspace/dashboard-actions";
export * from "../components/workspace/external-integration";
export * from "../components/workspace/operational-records";
export * from "../components/workspace/visual-choice-fields";
export * from "../components/workspace/workspace-search";
export * from "../components/workspace/link-sharing";
export * from "../components/workspace/text-annotations";
export * from "../components/workspace/import-review";
export * from "../components/workspace/recipient-selection";
export * from "../components/workspace/artifact-preview";
export * from "../components/workflow/user-flow-map";
export * from "../components/workspace/page-section";
export * from "../components/workspace/profile-layout";
export * from "../components/workspace/record-list";
export * from "../components/workspace/profile-pages";
export * from "../components/workspace/guardian-dashboard-page";
export * from "../components/workspace/site-leader-dashboard-page";
export * from "../components/workspace/teaching-dashboard-page";
export * from "../components/workspace/registrar-dashboard-page";
export * from "../components/workspace/program-administration-page";
export * from "../components/workspace/administrative-record-pages";
export * from "../components/workspace/learner-records-pages";
export * from "../components/workspace/credential-card";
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
export * from "../components/workspace/account-settings";
export * from "../components/workspace/account-sessions";
export * from "../components/workspace/conversation-studio";
export * from "../components/workspace/launch-studio-page";
export {
  LaunchApprovalPanel,
  LaunchApprovalsPage,
  type LaunchApprovalAuthorization,
  type LaunchApprovalDecisionDraft,
  type LaunchApprovalItem,
  type LaunchApprovalPanelProps,
  type LaunchApprovalsFilter,
  type LaunchApprovalsPageProps,
  type LaunchApprovalState,
  type LaunchApprovalStatus,
} from "../components/workspace/launch-approval";
export * from "../components/workspace/program-studio-page";
export * from "../components/workspace/questionnaire-model";
export * from "../components/workspace/question-response-field";
export * from "../components/workspace/questionnaire";
export * from "../components/workspace/questionnaire-authoring";
export type { PageCommandState } from "../components/workspace/page-command";
export type { WindowState } from "../components/workspace/window-state";
export * from "../components/workspace/class-announcements-page";
export type { OwnContextRequirement } from "../components/workspace/own-context-panel";
export * from "../components/workspace/offering-catalog-page";
export * from "../components/workspace/completion-policy-page";
export * from "../components/workspace/extracted/calendar";
export * from "../components/workspace/extracted/commerce";
export * from "../components/workspace/extracted/reports";
export * from "../components/workspace/extracted/records";
export * from "../components/workspace/extracted/administration";
