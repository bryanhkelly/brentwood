# Component handoff

Candidate exports: FileUploader, AttachmentCollection, FileUploadState, AttachmentVersion, AttachmentItem, FileSelectionResult, FileUploadConstraints, AttachmentActions. See owning Storybook stories and INTERACTION-CONTRACTS.md. Preserve FileSelectionField for existing consumers. Actual file transfer, preview renderer, replacement selection, backend validation and permission enforcement remain app-owned. Media/document preview composition and remaining family acceptance are open.
