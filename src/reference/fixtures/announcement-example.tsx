import { useState } from "react";
import {
  ActionDialog,
  AnnouncementFields,
  Button,
  DirectoryTable,
  Drawer,
  Field,
  Notice,
  Panel,
  RichContentViewer,
  Select,
  Stack,
  StatusBadge,
  useFormValidation,
  type AnnouncementDraft,
} from "../../index";

const rows = [
  {
    id: "a",
    title: "December learning schedule",
    audience: "All enrolled learners",
    author: "Jordan Williams",
    date: "Dec 7 · 9:00 AM",
    status: "Scheduled",
    tone: "info",
  },
  {
    id: "b",
    title: "Community open house",
    audience: "North Learning Center",
    author: "Taylor Brooks",
    date: "Dec 4",
    status: "Published",
    tone: "success",
  },
  {
    id: "c",
    title: "Winter workshop reminders",
    audience: "Teaching team",
    author: "Morgan Lee",
    date: "Not scheduled",
    status: "Draft",
    tone: "neutral",
  },
] as const;
export function AnnouncementExample({
  manage = true,
  composeFirst = false,
}: {
  manage?: boolean;
  composeFirst?: boolean;
}) {
  const [open, setOpen] = useState(composeFirst && manage);
  const [review, setReview] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [draft, setDraft] = useState<AnnouncementDraft>({
    title: "December learning schedule",
    body: "Please review the updated session dates.",
    content: [{ id: "announcement-1", kind: "paragraph", text: "Please review the updated session dates." }],
    publishAt: "2026-12-07T09:00",
  });
  const [audience, setAudience] = useState("class");
  const announcementCheck = useFormValidation([
    ...(draft.title.trim() ? [] : [{ id: "class-announcement-title", label: "Title", message: "Enter a title." }]),
    ...(draft.body.trim()
      ? []
      : [{ id: "class-announcement-body", label: "Announcement", message: "Enter the announcement text." }]),
  ]);
  const item = rows.find((row) => row.id === selected);
  return (
    <>
      <Panel
        title="Announcements"
        description="Site-scoped publication records"
        actions={manage && <Button onClick={() => setOpen(true)}>New announcement</Button>}
      >
        <DirectoryTable
          label="Site announcements"
          caption="Authorized announcements"
          rows={rows}
          rowKey={(row) => row.id}
          columns={[
            { id: "title", title: "Announcement", render: (row) => row.title },
            { id: "audience", title: "Audience", render: (row) => row.audience },
            { id: "author", title: "Author", render: (row) => row.author },
            { id: "date", title: "Publication", render: (row) => row.date },
            { id: "status", title: "Status", render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge> },
          ]}
          rowActions={[
            { id: "review", label: "Review record", allowed: () => true, onClick: (row) => setSelected(row.id) },
          ]}
          rowActionsPresentation="menu"
          rowLabel={(row) => row.title}
        />
      </Panel>
      {manage && (
        <Drawer open={open} title="New announcement" onClose={() => setOpen(false)}>
          <Stack>
            <AnnouncementFields
              value={draft}
              onChange={setDraft}
              idPrefix="class-announcement"
              composition="formatted"
              features={["headings", "quotes"]}
              mentions={[
                { id: "jordan", label: "Jordan Williams" },
                { id: "morgan", label: "Morgan Lee" },
              ]}
              errors={{
                title: announcementCheck.error("class-announcement-title"),
                body: announcementCheck.error("class-announcement-body"),
              }}
              timezone="America/Los_Angeles"
              audience={
                <Field label="Authorized audience">
                  <Select value={audience} onChange={(event) => setAudience(event.target.value)}>
                    <option value="class">All enrolled learners</option>
                    <option value="staff">Teaching team</option>
                  </Select>
                </Field>
              }
            />
            <Button onClick={() => announcementCheck.check() && setReview(true)}>Review announcement</Button>
          </Stack>
        </Drawer>
      )}
      <ActionDialog
        open={review}
        title="Review announcement"
        description="Review the selected announcement and intended audience."
        confirmLabel="Close review"
        onClose={() => setReview(false)}
        onConfirm={() => setReview(false)}
      >
        <p>
          {draft.title} · {audience === "class" ? "All enrolled learners" : "Teaching team"}
        </p>
        <RichContentViewer blocks={draft.content ?? []} label="Announcement preview" />
        <Notice>Example only. Publication is not persisted.</Notice>
      </ActionDialog>
      <ActionDialog
        open={!!item}
        title={item?.title ?? "Review"}
        description="Review the recorded audience and status."
        confirmLabel="Close review"
        onClose={() => setSelected(undefined)}
        onConfirm={() => setSelected(undefined)}
      >
        <p>
          {item?.audience} · {item?.status}
        </p>
      </ActionDialog>
    </>
  );
}
