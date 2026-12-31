import { useState } from "react";
import { DocumentsPage, WorkQueuePage, type PageCommandState } from "@becomuna/brentwood";
import { routes } from "./routes";

const documentGroups = [
  { id: "", label: "All documents" },
  { id: "mine", label: "My documents" },
  { id: "classes", label: "Class files" },
];

const documents = [
  {
    id: "certificate",
    group: "mine",
    title: "Certificate of completion, Digital confidence",
    source: "Certificate",
    record: { label: "Credentials", href: "#" + routes.credentials.path },
    file: "PDF, 240 KB",
    updated: "Dec 5, 2026",
  },
  {
    id: "handout",
    group: "classes",
    title: "Working with AI handout",
    source: "Class material",
    record: { label: "AI & Digital Skills" },
    file: "PDF, 1.2 MB",
    updated: "Dec 4, 2026",
  },
];

/** Documents (shared.documents). Example files; opening one is simulated. */
export function DocumentsRoute() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  return (
    <DocumentsPage
      query={query}
      onQueryChange={setQuery}
      groups={documentGroups}
      group={group}
      onGroupChange={setGroup}
      command={command}
      state={{ kind: "ready" }}
      documents={documents
        .filter(
          (item) => (!group || item.group === group) && item.title.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .map(({ group: _group, ...item }) => ({
          ...item,
          open: {
            label: "Open file",
            onOpen: () => setCommand({ kind: "accepted", detail: `${item.title} opened (simulated).` }),
          },
        }))}
    />
  );
}

/** Work queue (shared.work-queue). Example work that opens this application's own pages. */
export function WorkQueueRoute() {
  return (
    <WorkQueuePage
      state={{ kind: "ready" }}
      groups={[
        {
          id: "week",
          title: "This week",
          items: [
            {
              id: "assignments",
              title: "Check your assignments",
              kind: "Assignment",
              detail: "AI & Digital Skills",
              due: "Due Dec 9",
              action: { label: "Open", href: "#" + routes.assignments.path },
            },
            {
              id: "messages",
              title: "Read a new message",
              kind: "Message",
              action: { label: "Read", href: "#" + routes.messages.path },
            },
          ],
        },
      ]}
    />
  );
}
