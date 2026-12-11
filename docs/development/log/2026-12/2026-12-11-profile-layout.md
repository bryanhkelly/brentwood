# Shared public profile layout

The owner approved profile mockups and asked for them to be built, starting with the SHCU page. References guide composition only; type, spacing, control and image sizes are unchanged.

- `ProfileLayout` fixes the order: About, highlights, a dated or ordered list, two offerings, people. The supporting column starts with the details panel, then one related record.
- The institution and site pages use it, because they share one page component. Announcements and follow preferences moved to the supporting column; the "does not grant affiliation" note now appears with the follow preferences.
- "Upcoming events" lists only events that have not passed.
- Class sharing and page sharing use one dialog.
- The pinned bar repeats the header controls. Keyboard focus returns to the matching header control when the bar leaves, and the product shell scrolls focused content clear of it.

Admission: four compositions need it (institution and site now; course, teacher and event next). `RecordLayout` was not extended because it serves operational records with caller-ordered content. `PersonProfilePage` remains the authorized full record.

Open: owner visual approval, API review by someone other than the author, and the course, teacher and event pages.
