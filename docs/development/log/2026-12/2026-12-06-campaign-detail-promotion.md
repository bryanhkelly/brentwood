# Campaign detail promotion

Promoted the existing campaign operations fixture into a canonical controlled CampaignDetailPage. The same fixture and outreach handoff consume the new page. Eligibility, recipient snapshots, scheduling, cancellation, results and retry remain caller-owned. The name is now controlled and included in the frozen snapshot. Empty names/messages, missing schedule or no eligible recipients disable scheduling.

This is a detail-page candidate, not complete campaign-family parity. The collection, durable delivery lifecycle and production integration remain outstanding. No real transport was introduced. Exact revision CI pending.
