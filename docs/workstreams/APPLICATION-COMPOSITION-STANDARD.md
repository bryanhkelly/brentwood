# Application composition standard — integration handoff candidate

Consume the exact verified Brentwood tarball selected in [VERIFIED-PACKAGE-BASELINE](../VERIFIED-PACKAGE-BASELINE.md). This is a proposed consumer standard for owner review, not application code or a stable-release declaration. Public websites remain separate.

| Surface         | Canonical composition                                                                                                                                                   | Required interaction states                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Product shell   | ProductShell, ProductNavigation, ProductContextSwitcher, PageFrame                                                                                                      | authorized context options, pending, unavailable, confirmed scope change, router-owned focus    |
| Dashboard       | DashboardLayout, DashboardPanel, EditorialFeature, DashboardTaskQueue, DashboardResumeActivity                                                                          | no highlights, one/many, loading, stale, denied, explicitly available tasks                     |
| Directory       | PageHeader, FilterBar, DirectoryTable, Pagination, ColumnConfiguration                                                                                                  | loading, empty, no match, partial, failure/retry, scoped row/bulk actions; stable identity      |
| Record detail   | RecordHeader, RecordFacts, RecordLayout, ContentTabs, RecordVersionHistory                                                                                              | status, scope, chronology, revision, unavailable and authorized actions                         |
| Editing         | Field, FormSection, controlled native choices, FormErrorSummary, ActionFooter, UnsavedChangesDialog                                                                     | dirty, pending, invalid, failure, concurrency conflict, confirmed result                        |
| Transaction     | OperationalFactSummary, WorkflowDecisionFields, ActionDialog, AsyncOperationStatus                                                                                      | review, explicit confirmation, pending, partial/failure, confirmed outcome; no inferred success |
| Configuration   | GuidedSetupShell, GuidedSetupProgress, ReadinessRequirements, visual choices                                                                                            | independent observed stages, draft, review, authorization, publication                          |
| Learning        | LearningActivityList, InstructionalMedia, RichContentViewer, QuestionResponseField, Questionnaire, InstructionalKnowledgeCheck, ClassScoreMatrix, ClassAttendanceMatrix | authorized access, progress, credit/noncredit scoring, no score vs zero, correction, release    |
| Evidence        | FileUploader, AttachmentCollection, ImagePreview, DocumentPreview, EvidenceRecordCollection                                                                             | selection/validation/transfer/retry/cancel/replace, version, permitted access                   |
| Communications  | MessageComposer, ConversationThread, RecipientConsentCollection, NotificationFeed                                                                                       | draft, pending, accepted vs delivered, consent/suppression, failure/retry                       |
| Reporting       | ReportChart, ReportHeatmap, GeographicReport, MetricCard, DirectoryTable                                                                                                | scoped measure/period, missing vs zero, exact values, print/accessibility; WS-09 authority      |
| Background work | BackgroundOperationList, QueryState, Notice                                                                                                                             | queued/running/paused/failed/cancelled/complete, unknown outcome, explicit retry/review         |

## Consumer compliance

- Import from `@becomuna/brentwood` and `@becomuna/brentwood/styles.css`; no copied package component implementation, private deep imports, duplicate design tokens or competing app-level primitives.
- Semantic tokens, one shell and main landmark, clear primary heading; route focus, accessible labels, keyboard and pointer/touch access. Internal scroll regions are named; do not accept document-level overflow.
- Application owns router, API/SDK calls, authorization, query state, state transformation and persistence. Controlled props represent observed facts; missing permissions never imply authorization. Preserve server errors/revision conflicts and use explicit idempotency where required.
- Do not treat hidden UI as security. No database/storage SDK or credentials in presentation package. No native Section model or separate noncredit gradebook.
- Start with the real application proving ground; use one approved package pin and permanent synthetic ecosystem. Consumer lint and architecture checks should enforce imports, token policy and dependency boundaries, with documented exceptions for separate public websites. Add app-level negative authorization and actual HTTP/SDK/persistence tests only when screen wiring is authorized.
- Do not turn this standard into a parallel implementation framework or duplicate components simply to match a persona.

## Handoff

Use [cross-foundation crosswalk](CROSS-FOUNDATION-CROSSWALK.md) to reconcile actual backend contracts first. Do not begin broad screen implementation during backend Phase 04. Component inventory and Storybook stories remain examples, not proof of consuming-app parity.
