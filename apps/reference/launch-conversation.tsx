import { useState } from "react";
import {
  ConversationStudio,
  DisclosureSection,
  FileUploader,
  Link,
  Notice,
  Panel,
  Stack,
  Typography,
  type AttachmentItem,
} from "@becomuna/brentwood";
import { launchSections, type LaunchSection } from "./launch-conversation-config";
import { onboardingPaths, routes } from "./routes";
import { writeWorkDraft } from "./work-drafts";
import { choicesChanged, conversationLimit, nextLaunchPrompt, restoreLaunchTurns, sentChoices, turnText } from "./launch-conversation-state";
import type { PilotState } from "./state";

export function LaunchConversation({
  section,
  state,
  update,
}: {
  section: LaunchSection;
  state: PilotState;
  update: (next: PilotState) => void;
}) {
  const config = launchSections.find((entry) => entry.id === section)!;
  const key = "siteHome:conversation:" + section;
  const saved = state.workDrafts[key] ?? {};
  const selected = (saved.profile ?? "").split("\n").filter(Boolean);
  const [limitReached, setLimitReached] = useState(false);
  const turns = restoreLaunchTurns(saved);
  const committed = sentChoices(turns);
  const selectionDirty = choicesChanged(selected, committed);
  const submitted = turns.map(turnText).join("\n\n");
  const files = (saved.evidence ?? "").split("\n").filter(Boolean);
  const overview = state.workDrafts["siteHome:conversation:overview"];
  const community = state.workDrafts["siteHome:conversation:community"];
  const context = [
    section !== "overview" && overview && restoreLaunchTurns(overview).map(turnText).join(" ").slice(0, 280),
    section !== "community" && community && sentChoices(restoreLaunchTurns(community)).join(", "),
  ]
    .filter(Boolean)
    .join(" · ");
  function save(fields: Record<string, string>) {
    update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, key, fields) });
  }
  const attachments: AttachmentItem[] = files.map((name, index) => ({
    id: String(index),
    name,
    state: { kind: "selected" },
    actions: { remove: true },
  }));
  const destinations: Record<LaunchSection, { title: string; path: string }[]> = {
    overview: [{ title: "Site profile", path: routes.site.path }],
    community: [{ title: "Site and community records", path: routes.site.path }],
    website: [{ title: "Open website editor and preview", path: routes.websiteBrand.path }],
    programs: [
      { title: "Open program catalog", path: routes.catalog.path },
      { title: "Manage programs", path: routes.programs.path },
    ],
    people: [
      { title: "Faculty recruitment and invitations", path: routes.faculty.path },
      { title: "Review staff onboarding", path: onboardingPaths.staffReview },
    ],
    spaces: [{ title: "Manage site and spaces", path: routes.site.path }],
    outreach: [{ title: "Prepare campaigns", path: routes.campaigns.path }],
    enrollment: [
      { title: "Configure enrollment policy", path: "/enrollments/setup" },
      { title: "Review learner onboarding", path: onboardingPaths.enrollmentReview },
    ],
    scheduling: [{ title: "Manage classes and schedules", path: routes.classes.path }],
    opening: [{ title: "Review operational authorization", path: routes.launch.path + "?legacy=1" }],
  };
  const messages = turns.flatMap((turn, index) => [
    { id: "user-" + index, author: "user" as const, body: turnText(turn) },
    { id: "assistant-" + index, author: "assistant" as const, body: nextLaunchPrompt(section, index) },
  ]);
  return (
    <ConversationStudio
      section={"Launch Studio / " + config.label}
      title={config.title}
      introduction={config.intro}
      context={
        context ? (
          <Typography as="p" tone="muted" variant="caption">
            From your earlier conversations: {context}
          </Typography>
        ) : undefined
      }
      messages={messages}
      question={config.question}
      choices={config.choices.map((title) => ({ id: title, title }))}
      selected={selected}
      onSelection={(id, checked) =>
        save({ profile: (checked ? [...selected, id] : selected.filter((item) => item !== id)).join("\n") })
      }
      selectionDirty={selectionDirty}
      attachmentCount={files.length}
      draft={saved.body ?? ""}
      onDraftChange={(value) => save({ body: value })}
      onSubmit={() => {
        const text = saved.body?.trim() ?? "";
        if (!text && !selectionDirty) return;
        const next = [...turns, { text, ...(selectionDirty ? { choices: selected } : {}) }];
        const conversation = JSON.stringify(next);
        if (conversation.length > conversationLimit) {
          setLimitReached(true);
          return;
        }
        setLimitReached(false);
        save({ conversation, body: "", notes: "" });
      }}
      attachments={
        <FileUploader
          label="Add reference files"
          items={attachments}
          multiple
          constraints={{ maxFiles: 10 }}
          description="Reference demo: only file names are retained, not file contents."
          onSelectFiles={(results) =>
            save({
              evidence: [
                ...files,
                ...results.filter((result) => !result.rejection).map((result) => result.file.name.replace(/\n/g, " ")),
              ].join("\n"),
            })
          }
          actions={{
            onRemove: (id) => save({ evidence: files.filter((_, index) => String(index) !== id).join("\n") }),
          }}
        />
      }
      artifacts={
        <Panel title={config.artifacts[0]} description="A working draft that evolves as you share information.">
          <Stack gap="relaxed">
            {limitReached && <Notice tone="attention">This local demo thread is full. Your unsent message has been retained.</Notice>}
            <Typography as="p" variant="body">
              {state.launch.savedName || "Community learning initiative"}
            </Typography>
            <DisclosureSection title={config.artifacts[0]} defaultOpen>
              <Stack>
                <Typography as="p" variant="reading">
                  {submitted ? (submitted.length > 500 ? submitted.slice(0, 500) + "…" : submitted) : "Share your ideas to begin the brief."}
                </Typography>
              </Stack>
            </DisclosureSection>
            <DisclosureSection title={config.artifacts[1]} defaultOpen>
              <Typography as="p" variant="body">
                {selected.join(" · ") || "No choices recorded yet."}
                {selectionDirty && " (unsent choices)"}
              </Typography>
            </DisclosureSection>
            <DisclosureSection title={config.artifacts[2]}>
              <Typography as="p" variant="body">
                Review the draft, confirm any missing details and use the related operational records before activation.
              </Typography>
              {files.length > 0 && (
                <Typography as="p" variant="caption">
                  {files.join(" · ")}
                </Typography>
              )}
            </DisclosureSection>
            {destinations[section].map((item) => (
              <Link key={item.path} href={"#" + item.path}>
                {item.title}
              </Link>
            ))}
            <Typography as="p" variant="caption" tone="muted">
              Reference demo · Saved locally. Follow-up questions are scripted; no live AI or operational actions.
            </Typography>
          </Stack>
        </Panel>
      }
    />
  );
}
