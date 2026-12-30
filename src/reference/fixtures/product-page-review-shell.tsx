import { useState, type ReactNode } from "react";
import {
  Avatar,
  Inline,
  ProductContextSwitcher,
  ProductIcon,
  ProductShell,
  Stack,
  Typography,
  type ProductIconName,
} from "../../index";

// Storybook-only context. The production application provides real routes, account and workspace grants.
const links: Record<string, readonly { id: string; label: string; icon: ProductIconName }[]> = {
  Learner: [
    { id: "home", label: "Home", icon: "home" },
    { id: "learning", label: "My learning", icon: "learning" },
    { id: "assignments", label: "Assignments", icon: "assignment" },
    { id: "calendar", label: "Calendar", icon: "calendar" },
    { id: "messages", label: "Messages", icon: "communication" },
    { id: "records", label: "Learning records", icon: "transcript" },
  ],
  Instruction: [
    { id: "home", label: "Teaching home", icon: "home" },
    { id: "classes", label: "Classes", icon: "class" },
    { id: "attendance", label: "Attendance", icon: "attendance" },
    { id: "calendar", label: "Calendar", icon: "calendar" },
    { id: "messages", label: "Messages", icon: "communication" },
    { id: "people", label: "People", icon: "people" },
  ],
  Administration: [
    { id: "home", label: "Overview", icon: "overview" },
    { id: "organizations", label: "Organizations", icon: "organization" },
    { id: "sites", label: "Sites", icon: "site" },
    { id: "programs", label: "Programs", icon: "program" },
    { id: "classes", label: "Classes", icon: "class" },
    { id: "enrollment", label: "Enrollment", icon: "enrollment" },
    { id: "people", label: "People", icon: "people" },
    { id: "calendar", label: "Calendar", icon: "calendar" },
    { id: "messages", label: "Messages", icon: "communication" },
    { id: "reporting", label: "Reporting", icon: "reporting" },
    { id: "settings", label: "Settings", icon: "settings" },
  ],
};
export function ProductPageReviewShell({ title, children }: { title: string; children: ReactNode }) {
  const group = title.split("/")[1] ?? "Shared";
  const role = group === "Administration" ? "Site administrator" : group === "Instruction" ? "Instructor" : "Learner";
  const items = links[group] ?? links.Learner!;
  const page = title.split("/").at(-1)?.toLowerCase() ?? "";
  const key = page.includes("enrollment")
    ? "enrollment"
    : page.includes("registration")
      ? "learning"
      : page.includes("class")
        ? group === "Learner"
          ? "learning"
          : "classes"
        : page.includes("site")
          ? "sites"
          : page.includes("program") || page.includes("course") || page.includes("deployment")
            ? "programs"
            : page.includes("message")
              ? "messages"
              : page.includes("calendar") || page.includes("collaboration") || page.includes("event")
                ? "calendar"
                : page.includes("attendance")
                  ? "attendance"
                  : page.includes("record") && group === "Learner"
                    ? "records"
                    : page.includes("organization")
                      ? "organizations"
                      : page.includes("assignment")
                        ? "assignments"
                        : page.includes("learning")
                          ? "learning"
                          : page.includes("person")
                            ? "people"
                            : "home";
  const [workspace, setWorkspace] = useState("center");
  return (
    <ProductShell
      groups={[
        {
          id: "workspace",
          label: "Workspace",
          items: items.map((item) => ({
            id: item.id,
            label: item.label,
            href: "#" + item.id,
            current: item.id === key,
            icon: <ProductIcon name={item.icon} />,
          })),
        },
      ]}
      onNavigate={(_item, event) => event.preventDefault()}
      context={
        <ProductContextSwitcher
          label="Workspace context"
          options={[{ id: "center", label: "Central Community Learning", detail: role }]}
          value={workspace}
          onChange={setWorkspace}
        />
      }
      account={
        <Inline wrap={false}>
          <Avatar name={role === "Learner" ? "Alex Morgan" : "Jordan Williams"} />
          <Stack gap="none">
            <Typography variant="subheading">{role === "Learner" ? "Alex Morgan" : "Jordan Williams"}</Typography>
            <Typography variant="caption" tone="muted">
              {role}
            </Typography>
          </Stack>
        </Inline>
      }
    >
      {children}
    </ProductShell>
  );
}
