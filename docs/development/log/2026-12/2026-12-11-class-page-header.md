# Enrolled class pages use the entity header

The owner did not see the header work in the demo. Two causes:

- The Cloudflare build of `01091574` failed, so the demo served the previous revision until `4c6cbc69` deployed. The Netlify copy of the demo does not track main.
- `LearnerClassPage` kept a branch from 2026-12-07 that gave instructional classes the plain page header and dropped their artwork. HEADERS did not migrate it.

`LearnerClassPage` now has one entity header. The reference classes pass the banner, accent and published instructor already used on their public page. Focus mode keeps its compact header. Teacher and administrator class pages already used the entity header and are unchanged.

HEADERS stays open: each header archetype still needs acceptance against the approved designs in the deployed demo.
