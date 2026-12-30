---
"@becomuna/brentwood": minor
---

Smaller initial downloads. No export, property or size limit is removed or raised.

These components now load their content the first time they are shown, and render immediately after that. Until then they show a loading message, and a failed download offers a retry. Server rendering returns the loading message. Tests that read them directly after rendering must wait for the content.

- Files and media: `FileUploader`, `ImageUploader`, `DocumentUploadField`, `DocumentRegister`, `DocumentPreview`, `ImageMetadataFields`, `MediaTranscript`, `TextAnnotationPanel`, `QRCodePanel`.
- Messages: `MessageComposer`, `AnnouncementFields`, `DiscussionPanel`, `NotificationPreferenceFields`.
- Classroom: `DevicePairingPanel`, `SharedPlaybackControls`, `ClassroomPromptComposer`, `LearnerReleasePanel`, `RoomHandoffPanel`, `InstructionDeviceTable`.
- Questions: `QuestionResponseField` for file, media, matrix, ranking, ordering, matching, fill-in-the-blank and composite answers. Other answer kinds render immediately.
- Scheduling and meetings: `RecurrenceFields`, `ScheduleExceptionCollection`, `SchedulingAssistant`, `OnlineMeetingSettings`, `OnlineMeetingParticipantList`, `OnlineMeetingRecordingList`.
- Records and administration: `ColumnConfiguration`, `CollectionOperationResults`, `ImportColumnMapping`, `CollectionExportFields`, `ImportPreview`, `IdentityReconciliationPanel`, `RecordVersionHistory`, `RecordChangeComparison`, `WorkflowDecisionFields`, `EvidenceRecordCollection`, `StructuralTemplatePicker`, `RecipientConsentCollection`, `OutreachWorkspace`.

Class names are merged with only the Tailwind groups Brentwood uses. An application that passes other Tailwind utilities (for example masks, filters or single rounded corners) through `className` gets them unchanged, without conflict removal.
