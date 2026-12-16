import { useState } from "react";
import {
  Button,
  CollaborationDirectoryPage,
  Drawer,
  Notice,
  Panel,
  Stack,
  type CollaborationDirectoryPageProps,
} from "../../index";
import { exampleSiteArtwork } from "./example-record-images";

const events = [
  {
    id: "1",
    title: "Community learning open house",
    detail: "Open house",
    person: "North Learning Center",
    date: "Dec 12 · 10:00 AM",
    context: "Main hall",
    participation: "24 confirmed",
    status: { label: "Scheduled", tone: "info" },
    openAllowed: true,
    photoSrc: exampleSiteArtwork,
  },
  {
    id: "2",
    title: "Family information evening",
    detail: "Information session",
    person: "Valor Academy",
    date: "Dec 15 · 6:00 PM",
    context: "Online",
    participation: "18 confirmed",
    status: { label: "Scheduled", tone: "info" },
    openAllowed: true,
  },
  {
    id: "3",
    title: "Winter campus tour",
    detail: "Campus tour",
    person: "Valor Academy",
    date: "Dec 19 · 11:00 AM",
    context: "Main campus",
    participation: "Not open",
    status: { label: "Draft", tone: "neutral" },
    openAllowed: true,
  },
] as const;
const groups = [
  {
    id: "1",
    title: "Digital skills study circle",
    detail: "Class group",
    person: "Jordan Williams",
    date: "Dec 8 · 4:00 PM",
    context: "Technology",
    participation: "12",
    status: { label: "Member", tone: "success" },
    openAllowed: true,
  },
  {
    id: "2",
    title: "Algebra study lab",
    detail: "Class group",
    person: "Taylor Brooks",
    date: "Dec 10 · 3:30 PM",
    context: "Mathematics",
    participation: "8",
    status: { label: "Request pending", tone: "attention" },
    openAllowed: true,
  },
  {
    id: "3",
    title: "Creative writing collective",
    detail: "Interest group",
    person: "Morgan Lee",
    date: "Dec 11 · 4:00 PM",
    context: "Language arts",
    participation: "16",
    status: { label: "Open to requests", tone: "info" },
    openAllowed: true,
  },
] as const;
const conferences = [
  {
    id: "1",
    title: "Fall progress conference",
    person: "Jordan Williams",
    context: "Alex Morgan · Digital skills",
    date: "Dec 9 · 11:00 AM Pacific",
    status: { label: "Confirmed", tone: "success" },
    openAllowed: true,
  },
  {
    id: "2",
    title: "Academic planning meeting",
    person: "Taylor Brooks",
    context: "Alex Morgan · Algebra I",
    date: "Dec 15 · 4:00 PM Pacific",
    status: { label: "Requested", tone: "info" },
    openAllowed: true,
  },
] as const;
export function CollaborationExample({
  kind,
  groupHref,
  instructorHref,
  awaitingGuardianPermission = false,
}: {
  kind: CollaborationDirectoryPageProps["kind"];
  groupHref?: string;
  instructorHref?: string;
  awaitingGuardianPermission?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const rows = kind === "events" ? events : kind === "groups" ? groups : conferences;
  const item = rows.find((row) => row.id === selected);
  return (
    <>
      <CollaborationDirectoryPage
        kind={kind}
        query={query}
        onQueryChange={setQuery}
        onOpen={setSelected}
        state={{
          kind: "ready",
          rows: rows
            .filter((row) => row.title.toLowerCase().includes(query.toLowerCase()))
            .map((row) => ({
              ...row,
              href: kind === "groups" && row.id === "1" ? groupHref : undefined,
              ...(kind === "groups" && row.id === "1" && awaitingGuardianPermission
                ? { status: { label: "Guardian permission required", tone: "attention" as const } }
                : {}),
              personHref: row.person === "Jordan Williams" ? instructorHref : undefined,
            })),
        }}
        context={
          kind === "events"
            ? "Central Community Learning · All authorized sites"
            : kind === "groups"
              ? "Explore your learning community and upcoming study sessions."
              : "Alex Morgan · Fall 2026"
        }
        summary={
          kind === "events"
            ? [
                { label: "Scheduled events", value: "2" },
                { label: "Draft events", value: "1" },
              ]
            : undefined
        }
        supportingContent={
          kind === "conferences" ? (
            <Panel title="Available appointments">
              <Stack>
                <p>Jordan Williams · December 10 · 2:00 PM Pacific</p>
                <Button onClick={() => setSelected("slot")}>Review available time</Button>
              </Stack>
            </Panel>
          ) : undefined
        }
      />
      <Drawer open={!!selected} title={item?.title ?? "Available appointment"} onClose={() => setSelected("")}>
        {item ? <p>{item.context}</p> : <Notice>Example appointment details; no booking has been created.</Notice>}
      </Drawer>
    </>
  );
}
