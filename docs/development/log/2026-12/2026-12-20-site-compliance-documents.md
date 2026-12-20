# Site compliance documents

Date: 2026-12-20

Site settings phase 2, product-owner directed: "upload documents like cert of occupancy".

## Meaningful changes

- `SiteComplianceDocuments` (`src/components/workspace/site-compliance-documents.tsx`) presents a site's
  certificates, inspections, insurance and policies: a summary (current, expiring soon, expired, advised and
  missing), the advised documents for the site's delivery that have no current record with a Record action, the
  recorded documents with their type, issuer, number, dates and status, Update and Archive actions, and a form
  to record or update a document (type grouped by building and safety, insurance and legal, programs with
  minors, food and health; title filled from the type; issue and expiry dates; reminder days; notes).
- `SiteSettingsPage` gains the "Documents and compliance" section in the Site group, shown when the caller
  passes `compliance`.
- New public types `SiteComplianceDocument`, `SiteComplianceDocumentDraft`, `SiteComplianceDocumentsProps` and
  `SiteComplianceStatus`; the freeze list is updated.
- Stories: `DocumentsAndCompliance` (record a missing document, update, archive) and `DocumentDates` (expiry
  before issue is refused).

## Verification

- Typecheck, lint and the site settings Storybook file (13 stories) pass.

## Remaining work

- Attaching a scanned copy of a document needs site-scoped uploads in the application; the form says so.
