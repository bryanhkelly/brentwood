# Notification experience redesign

Replace administrative card rows with canonical lightweight activity rows: contextual identity, blue unread cue, overflow, date grouping, related-update expansion, relative timestamps with exact evidence, search/category/context, and separate delivery history. Tray uses the same feed with fixed footer and bounded scroll. Notification read status never completes business work. Action labels navigate to existing authorized reference workflows. Demo account-local snooze and topic preference rules persist; snooze expires on the minute clock, mute applies to future events and follow removes mute without bypassing channel preferences. No real external delivery, API, or authorization added. Bulk mark-read retained; production subscription and event aggregation policy remain integration requirements.

## Governance

Each notification event contract must define source event and deduplication key, recipient and organization scope, category, priority, authorized destination, channel policy, aggregation key/window, privacy, retention and expiration. Read state is independent of task completion. Sensitive events must be authorized server-side before projection; never infer permission from the notification link. Quiet hours and digests are delivery policy, not evidence of successful delivery.
