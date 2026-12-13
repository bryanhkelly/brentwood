import { useState } from "react";
import { Button, Link, Notice, Panel, Stack, StudyGroupProfilePage } from "../../index";
import { DiscussionExample } from "./discussion-example";
import { exampleClassArtwork, examplePortrait } from "./example-record-images";

export function StudyGroupExample({
  variant = "member",
  initialTab = "overview",
  instructorHref,
  sessionHref,
  awaitingGuardianPermission = false,
}: {
  variant?: "member" | "visitor" | "facilitator";
  initialTab?: string;
  instructorHref?: string;
  sessionHref?: string;
  /** A minor member whose guardian has not allowed participation cannot use member capabilities. */
  awaitingGuardianPermission?: boolean;
}) {
  const [tab, setTab] = useState(initialTab);
  const [requested, setRequested] = useState(false);
  const [session, setSession] = useState(false);
  const approved = variant !== "visitor" && !awaitingGuardianPermission;
  return (
    <StudyGroupProfilePage
      state={{
        kind: "ready",
        record: {
          name: "Digital skills study circle",
          imageSrc: exampleClassArtwork,
          subtitle: "Peer learning · AI & Digital Skills",
          description: "Practice together, share questions, and review the weekly exercises with your facilitator.",
          status: {
            label: approved
              ? "Active member"
              : awaitingGuardianPermission
                ? "Guardian permission required"
                : requested
                  ? "Request pending"
                  : "Not joined",
            tone: approved ? "success" : awaitingGuardianPermission ? "attention" : "neutral",
          },
          headerMetadata: [
            {
              label: "Facilitator",
              value: instructorHref ? (
                <Link variant="entity" href={instructorHref}>
                  Jordan Williams
                </Link>
              ) : (
                "Jordan Williams"
              ),
            },
            { label: "Next meeting", value: "Dec 9 · 4:00 PM Pacific" },
          ],
          summary: [
            { id: "members", label: "Approved members", value: "8", detail: "Capacity 12" },
            ...(approved
              ? [
                  { id: "sessions", label: "Upcoming sessions", value: "2" },
                  { id: "posts", label: "Discussion posts", value: "6" },
                ]
              : []),
          ],
          facts: [
            { label: "Group type", value: "Study circle" },
            { label: "Membership", value: "Approval required" },
            { label: "Learning approach", value: "Peer practice, discussion and review" },
            { label: "Meeting cadence", value: "Weekly study sessions" },
          ],
          discussion: approved ? (
            <DiscussionExample group moderator={variant === "facilitator"} instructorHref={instructorHref} />
          ) : undefined,
          resources: approved ? (
            <Panel title="Study resources">
              <p>Session worksheet and practice guide</p>
            </Panel>
          ) : undefined,
          sessions: approved
            ? {
                rows: [
                  {
                    id: "next",
                    name: "Weekly practice",
                    starts: "Dec 9 · 4:00 PM",
                    location: "Room 2",
                    status: { label: "Scheduled", tone: "info" },
                    openAllowed: true,
                    href: sessionHref,
                  },
                  {
                    id: "review",
                    name: "Peer review",
                    starts: "Dec 16 · 4:00 PM",
                    location: "Room 2",
                    status: { label: "Scheduled", tone: "neutral" },
                  },
                ],
                onOpen: () => setSession(true),
              }
            : undefined,
          members: approved
            ? {
                rows: [
                  {
                    id: "teacher",
                    name: "Jordan Williams",
                    photoSrc: examplePortrait,
                    role: "Facilitator",
                    membership: "Approved",
                    openAllowed: !!instructorHref,
                    href: instructorHref,
                  },
                  { id: "learner", name: "Alex Morgan", role: "Learner", membership: "Approved" },
                ],
              }
            : undefined,
          moderation:
            variant === "facilitator" ? (
              <Panel title="Membership review">
                <p>Review pending requests using the authorized membership workflow.</p>
              </Panel>
            ) : undefined,
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      actions={
        !approved &&
        !awaitingGuardianPermission && (
          <Button disabled={requested} onClick={() => setRequested(true)}>
            {requested ? "Request pending" : "Request to join"}
          </Button>
        )
      }
      overviewContent={
        awaitingGuardianPermission ? (
          <Notice tone="attention">
            A guardian must allow participation before you can join sessions, discussion and resources in this study
            circle.
          </Notice>
        ) : (
          approved && (
            <Panel title="Next study session">
              <Stack>
                <p>Weekly practice · Dec 9 · Room 2</p>
                <Button variant="outline" onClick={() => setTab("sessions")}>
                  View sessions
                </Button>
              </Stack>
            </Panel>
          )
        )
      }
      rail={
        session && (
          <Panel title="Session preview">
            <p>Weekly practice · Dec 9 · 4:00 PM Pacific</p>
            <Button variant="outline" onClick={() => setSession(false)}>
              Close preview
            </Button>
          </Panel>
        )
      }
    />
  );
}
