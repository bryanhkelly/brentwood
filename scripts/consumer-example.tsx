import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@becomuna/brentwood/styles.css";
// Consumers import the layer entry points; the aggregate root is transitional.
import { ProductIcon, Stack, Field, Input, Button, WorkspaceNotice, HelpPopover } from "@becomuna/brentwood/core";
import {
  ProductShell,
  ProductContextSwitcher,
  PageFrame,
  PageHeader,
  DirectoryTable,
  ContextTray,
  ActionFooter,
  StatusBadge,
  type ProductContextState,
  type DirectoryColumn,
} from "@becomuna/brentwood/patterns";
type Row = { id: string; name: string; site: string };
const columns: readonly DirectoryColumn<Row>[] = [{ id: "name", title: "Name", render: (row) => row.name }];
const initial = [
  { id: "1", name: "Digital skills", site: "north" },
  { id: "2", name: "Career exploration", site: "west" },
];
function routeFromLocation() {
  return location.pathname === "/schedule" ? "schedule" : "programs";
}
function App() {
  const [scope, setScope] = useState("north"),
    [rows, setRows] = useState<Row[]>(initial);
  const [draft, setDraft] = useState<Row | null>(null),
    [notice, setNotice] = useState("");
  const [route, setRoute] = useState(routeFromLocation);
  const [state, setState] = useState<ProductContextState>({ kind: "idle" });
  const frame = useRef<HTMLElement>(null),
    navigated = useRef(false);
  useEffect(() => {
    const pop = () => {
      navigated.current = true;
      setRoute(routeFromLocation());
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    if (!navigated.current) return;
    const id = requestAnimationFrame(() => frame.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [route]);
  const title = route === "programs" ? "Program administration" : "Schedule";
  return (
    <ProductShell
      groups={[
        {
          id: "work",
          items: [
            {
              id: "programs",
              label: "Programs",
              href: "/programs",
              icon: <ProductIcon name="program" />,
              current: route === "programs",
            },
            {
              id: "schedule",
              label: "Schedule",
              href: "/schedule",
              icon: <ProductIcon name="calendar" />,
              current: route === "schedule",
            },
          ],
        },
      ]}
      onNavigate={(item, event) => {
        event.preventDefault();
        if (item.id !== route) {
          navigated.current = true;
          history.pushState(null, "", item.href);
          setRoute(routeFromLocation());
        }
      }}
      context={
        <ProductContextSwitcher
          label="Switch site"
          options={[
            { id: "north", label: "North site" },
            { id: "west", label: "West site" },
          ]}
          value={scope}
          onChange={(id) => {
            setState({ kind: "pending" });
            setNotice("");
            window.setTimeout(() => {
              setScope(id);
              setState({ kind: "idle" });
            }, 100);
          }}
          state={state}
        />
      }
    >
      <PageFrame ref={frame} aria-labelledby="title">
        <PageHeader
          titleId="title"
          title={title}
          actions={route === "programs" ? <StatusBadge>Draft</StatusBadge> : undefined}
        />
        <Stack>
          <div>
            <HelpPopover title="Program administration">
              <p>Manage programs in the selected site.</p>
            </HelpPopover>
          </div>
          {notice && <WorkspaceNotice tone="success">{notice}</WorkspaceNotice>}
          {route === "programs" ? (
            <DirectoryTable
              label="Programs"
              caption="Example records"
              rows={rows.filter((r) => r.site === scope)}
              rowKey={(r) => r.id}
              columns={columns}
              rowActions={[
                { id: "edit", label: (r) => "Edit " + r.name, allowed: () => true, onClick: (r) => setDraft({ ...r }) },
              ]}
            />
          ) : (
            <p>No scheduled sessions in this example.</p>
          )}
          <ContextTray title="Edit program" open={!!draft} onClose={() => setDraft(null)}>
            {draft && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.name.trim()) return;
                  setRows((prev) => prev.map((r) => (r.id === draft.id ? { ...draft, name: draft.name.trim() } : r)));
                  setDraft(null);
                  setNotice("Example program saved.");
                }}
              >
                <Field label="Program name" required>
                  <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                </Field>
                <ActionFooter>
                  <Button type="submit" disabled={!draft.name.trim()}>
                    Save changes
                  </Button>
                  <Button variant="outline" onClick={() => setDraft(null)}>
                    Cancel
                  </Button>
                </ActionFooter>
              </form>
            )}
          </ContextTray>
        </Stack>
      </PageFrame>
    </ProductShell>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
