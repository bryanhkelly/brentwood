# Common document upload component

Date: 2026-12-20

Product-owner directed: "every doc upload should use a common component defined in brentwood that includes this
capability". The site compliance section's document form becomes the shared component every document upload
uses.

## Meaningful changes

- `DocumentUploadField` (`src/components/workspace/document-upload-field.tsx`) is the one document upload
  control: the file (through `FileSelectionField`), the stored copy with an optional link, and where the upload
  stands (preparing, uploading with progress, checking for malware, uploaded and checked, failed). With
  `details` it also asks for the document's type (grouped options that fill an untouched title), title, issuer,
  reference number, issue and expiry dates, reminder days and notes, in any subset the caller names. It does
  no transport, hashing or scanning; the caller reports progress.
- `DocumentRegister` (`src/components/workspace/document-register.tsx`, replacing
  `site-compliance-documents.tsx`) is the generic register of tracked documents: status summary, advised types
  not yet recorded, documents with expiry status and the stored copy's name, a "View copy" command
  (`onOpenFile`, with `openingFileId` while the caller fetches a short-lived signed link), Update and Archive, and
  a record form built on `DocumentUploadField`. Its wording is supplied by the caller.
- `SiteSettingsPage`'s "Documents and compliance" section renders `DocumentRegister` with the site's wording;
  its `compliance` prop is typed `SiteDocumentsProps`. The draft now carries `file`, and type groups are
  display labels.
- Public API: adds `DocumentRegister`, `DocumentUploadField`, `documentDetailFields`, `documentDetailLabel` and
  the types `DocumentDetailField`, `DocumentDetailsDraft`, `DocumentRegisterProps`, `DocumentTypeOption`,
  `DocumentUploadFieldProps`, `DocumentUploadProgress`, `SiteDocumentsProps`, `TrackedDocument`,
  `TrackedDocumentDraft` and `TrackedDocumentStatus`; removes the `SiteCompliance*` types published earlier
  today (not yet consumed outside Becomuna's branch). Catalog guidance and family registration added.
- Stories: "03 Components/Document upload" `PlainAttachment` (upload progress to checked) and `WithExpiry`
  (type fills title, expiry before issue refused, a new file replaces the stored copy); the site settings
  stories attach copies.

## Verification

- Typecheck, lint, format, build, unit (967), foundations (244), docs:test, naming:check, pages:contracts,
  test:publish and the full Storybook run (1004) pass.

## Remaining work

- Becomuna moves its curriculum asset and assignment submission uploads onto `DocumentUploadField`, and site
  documents gain an upload purpose so copies can be attached.
