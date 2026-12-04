# Shared interaction contracts

## V7-01

FileUploader receives owner-supplied AttachmentItem records with stable IDs and lifecycle states. Native selection and drop emit FileSelectionResult entries, including advisory type/size/count rejection. The caller chooses entries to retain, performs authoritative validation, uploads, persists, retries and cancels. Failed uploads occupy capacity; rejected and cancelled entries do not. Progress is optional percent 0–100; absent progress is indeterminate. Complete means caller-confirmed completion. Processing is distinct from upload. Required is an accessible instruction; collection-level required validation is caller-owned.

AttachmentCollection renders file metadata, lifecycle, optional history, and explicitly granted action controls with callbacks. Read-only permits preview/download/history but suppresses mutation. Disabled disables command buttons. Replace and preview callbacks are presentation entry points; the consuming app supplies the actual replacement selection/preview surface. Browser MIME and extensions are advisory, not security validation. Never derive authorization from UI flags.

FileSelectionField remains the lightweight single-file local selection contract. No provider or SDK dependency. Backend-agent agreement remains pending.
