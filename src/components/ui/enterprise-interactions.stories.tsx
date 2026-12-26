import { formatDate } from "../../lib/format-date";
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  AnnouncementBanner,
  Breadcrumbs,
  Button,
  Combobox,
  DateRangeField,
  DropdownMenu,
  Field,
  FormErrorSummary,
  Input,
  Modal,
  MultiSelect,
  OverflowMenu,
  PageFrame,
  PageHeader,
  Pagination,
  Skeleton,
  Stack,
  Switch,
  ToastRegion,
  Toolbar,
  UnsavedChangesDialog,
  UnsavedChangesNotice,
  type ToastMessage,
} from "../../index";

const meta = { title: "03 Components/Enterprise interactions", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Menus() {
  const [action, setAction] = useState("None");
  const [overflow, setOverflow] = useState("None");
  return (
    <Stack>
      <p role="status">Menu action: {action}</p>
      <p role="status">Overflow action: {overflow}</p>
      <Toolbar label="Record commands">
        <DropdownMenu
          label="Record actions"
          items={[
            { id: "archive", label: "Archive record" },
            { id: "delete", label: "Delete record", destructive: true, disabled: true },
            { id: "duplicate", label: "Duplicate record" },
          ]}
          onSelect={(id) => setAction(id === "archive" ? "Archive record" : "Duplicate record")}
        />
        <OverflowMenu
          label="More record actions"
          items={[{ id: "rename", label: "Rename record" }]}
          onSelect={() => setOverflow("Rename record")}
        />
      </Toolbar>
    </Stack>
  );
}
export const MenusInteractive: Story = {
  render: () => <Menus />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Record actions" });
    trigger.focus();
    await userEvent.keyboard("{ArrowUp}");
    const last = await canvas.findByRole("menuitem", { name: "Duplicate record" });
    await expect(last).toHaveFocus();
    await expect(last).toHaveAttribute("tabindex", "-1");
    await expect(trigger).toHaveAttribute("tabindex", "0");
    await expect(canvas.getByRole("menuitem", { name: "Delete record" })).toBeDisabled();
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByRole("menuitem", { name: "Archive record" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(await canvas.findByRole("menuitem", { name: "Archive record" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("button", { name: "Record actions" }));
    await expect(await canvas.findByRole("menu", { name: "Record actions" })).toBeVisible();
    await userEvent.tab();
    await expect(canvas.queryByRole("menu", { name: "Record actions" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Record actions" }));
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("menu", { name: "Record actions" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Record actions" }));
    await userEvent.click(await canvas.findByRole("menuitem", { name: "Archive record" }));
    await expect(canvas.getByText("Menu action: Archive record")).toBeVisible();
    await expect(canvas.queryByRole("menu", { name: "Record actions" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Record actions" }));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(canvas.getByText("Menu action: Duplicate record")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "More record actions" }));
    await userEvent.click(await canvas.findByRole("menuitem", { name: "Rename record" }));
    await expect(canvas.getByText("Overflow action: Rename record")).toBeVisible();
  },
};

function Selection() {
  const [site, setSite] = useState("");
  const [roles, setRoles] = useState<string[]>([]);
  const [enabled, setEnabled] = useState(false);
  const options = [
    { value: "north", label: "North site" },
    { value: "central", label: "Central learning center" },
  ];
  const roleOptions = [
    { value: "registrar", label: "Registrar" },
    { value: "instructor", label: "Instructor" },
  ];
  return (
    <Stack>
      <Field label="Site">
        <Combobox options={options} value={site} onValueChange={setSite} placeholder="Search sites" />
      </Field>
      <p role="status">Selected site: {options.find((option) => option.value === site)?.label ?? "None"}</p>
      <Field label="Roles">
        <MultiSelect options={roleOptions} value={roles} onValueChange={setRoles} placeholder="Search roles" />
      </Field>
      <Field label="Email notifications">
        <Switch checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
      </Field>
      <p role="status">Notifications: {enabled ? "On" : "Off"}</p>
    </Stack>
  );
}
export const SelectionVisualReview: Story = { render: () => <Selection /> };
export const SelectionInteractive: Story = {
  render: () => <Selection />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const site = canvas.getByRole("combobox", { name: "Site" });
    const roles = canvas.getByRole("combobox", { name: "Roles" });
    await userEvent.click(site);
    await expect(canvas.getByRole("listbox")).toBeVisible();
    await userEvent.tab();
    await expect(roles).toHaveFocus();
    await expect(site).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("option", { name: "Central learning center" })).not.toBeInTheDocument();
    await expect(site).toHaveValue("");
    await userEvent.click(site);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(site).toHaveValue("Central learning center");
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
    await userEvent.click(site);
    await userEvent.pointer([
      { keys: "[TouchA>]", target: canvas.getByRole("option", { name: "North site" }) },
      { keys: "[/TouchA]" },
    ]);
    await expect(site).toHaveValue("North site");
    await expect(canvas.getByText("Selected site: North site")).toBeVisible();
    await userEvent.click(roles);
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("list", { name: "Selected Roles" })).toHaveTextContent("Registrar");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
    await userEvent.click(roles);
    await userEvent.tab();
    await expect(roles).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(canvas.getByRole("button", { name: "Remove Registrar" }));
    await expect(canvas.queryByRole("button", { name: "Remove Registrar" })).not.toBeInTheDocument();
    const notifications = canvas.getByRole("switch", { name: "Email notifications" });
    notifications.focus();
    await expect(notifications).not.toBeChecked();
    await userEvent.keyboard(" ");
    await expect(notifications).toBeChecked();
    const track = notifications.nextElementSibling!;
    const style = canvasElement.ownerDocument.defaultView!.getComputedStyle(track);
    await expect(style.outlineStyle).toBe("solid");
    await expect(style.outlineWidth).toBe("2px");
    await expect(style.outlineOffset).toBe("-2px");
    await expect(style.boxShadow).toBe("none");
    await expect(canvas.getByText("Notifications: On")).toBeVisible();
  },
};

function Feedback() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [banner, setBanner] = useState(true);
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const invalid = submitted && !name.trim();
  return (
    <Stack>
      {banner && (
        <AnnouncementBanner title="Scheduled maintenance" onDismiss={() => setBanner(false)}>
          Example maintenance window on Dec 15.
        </AnnouncementBanner>
      )}
      <Skeleton label="Loading enrollment summary" />
      {invalid && (
        <FormErrorSummary errors={[{ id: "display-name", label: "Display name", message: "Enter a display name." }]} />
      )}
      <Field label="Display name" error={invalid ? "Enter a display name." : undefined}>
        <Input id="display-name" value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Button
        onClick={() => {
          setSubmitted(true);
          if (name.trim()) setToasts([{ id: "saved", title: "Display name saved", tone: "success" }]);
        }}
      >
        Save display name
      </Button>
      <ToastRegion
        toasts={toasts}
        onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))}
      />
    </Stack>
  );
}
export const FeedbackInteractive: Story = {
  render: () => <Feedback />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status", { name: "Loading enrollment summary" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss Scheduled maintenance" }));
    await expect(canvas.queryByRole("region", { name: "Scheduled maintenance" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Save display name" }));
    await expect(canvas.getByText("Correct the following before continuing")).toBeVisible();
    await userEvent.click(canvas.getByRole("link", { name: /Display name/ }));
    await expect(canvas.getByRole("textbox", { name: "Display name" })).toHaveFocus();
    await userEvent.type(canvas.getByRole("textbox", { name: "Display name" }), "Alex");
    await userEvent.click(canvas.getByRole("button", { name: "Save display name" }));
    await expect(canvas.getByText("Display name saved")).toBeVisible();
    await expect(canvas.getByRole("group", { name: "Notifications" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss Display name saved" }));
    await expect(canvas.queryByRole("group", { name: "Notifications" })).not.toBeInTheDocument();
    await expect(canvas.queryByText("Display name saved")).not.toBeInTheDocument();
  },
};

function NavigationAndDrafts() {
  const [page, setPage] = useState(1);
  const records = ["Jordan Ellis", "Alex Morgan", "Sam Rivera", "Riley Chen", "Avery Chen"];
  const [start, setStart] = useState("2026-11-01");
  const [end, setEnd] = useState("2026-11-30");
  const [draft, setDraft] = useState("Digital skills");
  const [saved, setSaved] = useState("Digital skills");
  const [leave, setLeave] = useState(false);
  const dirty = draft !== saved;
  const visible = records[page - 1];
  return (
    <PageFrame width="reading" aria-labelledby="enterprise-nav-title">
      <PageHeader
        titleId="enterprise-nav-title"
        title="Enrollment records"
        breadcrumbs={
          <Breadcrumbs
            items={[
              { id: "home", label: "Home", href: "#home" },
              { id: "records", label: "Enrollment records", current: true },
            ]}
          />
        }
      />
      <Stack className="mt-6">
        <p role="status">Visible record: {visible}</p>
        <Pagination page={page} pageCount={records.length} onPageChange={setPage} label="Enrollment pages" />
        <DateRangeField
          start={start}
          end={end}
          onStartChange={setStart}
          onEndChange={setEnd}
          timezone="Pacific Time"
          presets={[
            { id: "november", label: "Nov 2026", start: "2026-11-01", end: "2026-11-30" },
            { id: "october", label: "Oct 2026", start: "2026-10-01", end: "2026-10-31" },
          ]}
        />
        <p role="status">
          Dates: {formatDate(start)} to {formatDate(end)}
        </p>
        <Button type="button" variant="outline" onClick={() => setEnd("2026-09-01")}>
          Example: move end before start
        </Button>
        <Field label="Working title">
          <Input value={draft} onChange={(event) => setDraft(event.target.value)} />
        </Field>
        {dirty && <UnsavedChangesNotice />}
        <Button onClick={() => setSaved(draft)}>Save draft</Button>
        <Button variant="outline" onClick={() => (dirty ? setLeave(true) : undefined)}>
          Leave editor
        </Button>
        <UnsavedChangesDialog
          open={leave}
          onStay={() => setLeave(false)}
          onDiscard={() => {
            setDraft(saved);
            setLeave(false);
          }}
        />
      </Stack>
    </PageFrame>
  );
}
export const NavigationInteractive: Story = {
  render: () => <NavigationAndDrafts />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Enrollment records");
    await expect(
      within(canvas.getByRole("navigation", { name: "Breadcrumb" })).getByText("Enrollment records"),
    ).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("Visible record: Jordan Ellis")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Visible record: Alex Morgan")).toBeVisible();
    const october = canvas.getByRole("radio", { name: "Oct 2026" });
    await userEvent.click(october);
    await expect(october).toBeChecked();
    await expect(canvas.getByText("Dates: Oct 1, 2026 to Oct 31, 2026")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Example: move end before start" }));
    await expect(canvas.getByText("End date must be on or after the start date.")).toBeVisible();
    await expect(october).not.toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Nov 2026" })).not.toBeChecked();
    const title = canvas.getByRole("textbox", { name: "Working title" });
    await userEvent.clear(title);
    await userEvent.type(title, "Updated skills");
    await expect(canvas.getByText("You have unsaved changes.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Leave editor" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Discard unsaved changes?" })).getByRole("button", {
        name: "Discard changes",
      }),
    );
    await expect(title).toHaveValue("Digital skills");
    await expect(canvas.queryByText("You have unsaved changes.")).not.toBeInTheDocument();
  },
};

// Regression coverage for listbox behaviour shared by Combobox and Multiselect.
const campuses = [
  { value: "north campus", label: "North campus" },
  { value: "east/annex", label: "East annex", disabled: true },
  { value: "south & west", label: "South and west campus" },
  ...Array.from({ length: 12 }, (_, index) => ({
    value: "site " + (index + 1),
    label: "Satellite site " + (index + 1),
  })),
];
function ListboxInDialog() {
  const [open, setOpen] = useState(true);
  const [campus, setCampus] = useState("");
  const [teams, setTeams] = useState<string[]>([]);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open campus dialog</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Assign campus">
        <Stack>
          <Field label="Campus">
            <Combobox options={campuses} value={campus} onValueChange={setCampus} />
          </Field>
          <Field label="Teams">
            <MultiSelect options={campuses} value={teams} onValueChange={setTeams} />
          </Field>
          <p role="status">Campus: {campus || "None"}</p>
        </Stack>
      </Modal>
    </>
  );
}
export const ListboxKeyboardInDialog: Story = {
  render: () => <ListboxInDialog />,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole("dialog", { name: "Assign campus" });
    const campus = within(dialog).getByRole("combobox", { name: "Campus" });
    await userEvent.click(campus);
    // Option ids are positional, so values with spaces and punctuation still yield valid references.
    const active = campus.getAttribute("aria-activedescendant");
    await expect(active).toMatch(/^[^\s]+$/);
    await expect(canvasElement.ownerDocument.getElementById(active!)).toHaveTextContent("North campus");
    // ArrowDown skips the disabled option.
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvasElement.ownerDocument.getElementById(campus.getAttribute("aria-activedescendant")!),
    ).toHaveTextContent("South and west campus");
    // The active option is scrolled into view in a long list.
    for (let step = 0; step < 12; step++) await userEvent.keyboard("{ArrowDown}");
    const last = canvasElement.ownerDocument.getElementById(campus.getAttribute("aria-activedescendant")!)!;
    await expect(last).toHaveTextContent("Satellite site 12");
    const list = body.getByRole("listbox");
    const listBox = list.getBoundingClientRect(),
      optionBox = last.getBoundingClientRect();
    await expect(optionBox.bottom).toBeLessThanOrEqual(listBox.bottom + 1);
    // ArrowDown at the end stays on the last option.
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvasElement.ownerDocument.getElementById(campus.getAttribute("aria-activedescendant")!),
    ).toHaveTextContent("Satellite site 12");
    // Escape closes the list but not the surrounding dialog.
    await userEvent.keyboard("{Escape}");
    await expect(campus).toHaveAttribute("aria-expanded", "false");
    await expect(dialog).toBeVisible();
    const teams = within(dialog).getByRole("combobox", { name: "Teams" });
    await userEvent.click(teams);
    await userEvent.keyboard("{Enter}");
    await expect(within(dialog).getByRole("list", { name: "Selected Teams" })).toHaveTextContent("North campus");
    await userEvent.keyboard("{Escape}");
    await expect(teams).toHaveAttribute("aria-expanded", "false");
    await expect(dialog).toBeVisible();
    // A touch that lands on an option selects only on release (click), not on contact.
    await userEvent.click(campus);
    const south = body.getByRole("option", { name: "South and west campus" });
    south.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: "touch" }));
    await expect(within(dialog).getByText("Campus: None")).toBeVisible();
    await userEvent.pointer([{ keys: "[TouchA>]", target: south }, { keys: "[/TouchA]" }]);
    await expect(within(dialog).getByText("Campus: south & west")).toBeVisible();
  },
};

function TypeaheadMenu() {
  const [action, setAction] = useState("None");
  return (
    <Stack>
      <p role="status">Chosen: {action}</p>
      <DropdownMenu
        label="Enrollment actions"
        items={[
          { id: "approve", label: "Approve" },
          { id: "archive", label: "Archive" },
          { id: "defer", label: "Defer", disabled: true },
          { id: "duplicate", label: "Duplicate" },
          { id: "export", label: "Export" },
        ]}
        onSelect={setAction}
      />
    </Stack>
  );
}
export const MenuTypeahead: Story = {
  render: () => <TypeaheadMenu />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Enrollment actions" }));
    const menu = await canvas.findByRole("menu", { name: "Enrollment actions" });
    await expect(within(menu).getByRole("menuitem", { name: "Approve" })).toHaveFocus();
    await userEvent.keyboard("a");
    await expect(within(menu).getByRole("menuitem", { name: "Archive" })).toHaveFocus();
    // Disabled items are skipped by typeahead.
    await userEvent.keyboard("d");
    await expect(within(menu).getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(within(menu).getByRole("menuitem", { name: "Export" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(within(menu).getByRole("menuitem", { name: "Approve" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Enrollment actions" })).toHaveFocus();
  },
};

function ToastAnnouncements() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  return (
    <Stack>
      <Button
        onClick={() =>
          setToasts((current) => [
            ...current,
            { id: "saved-" + current.length, title: "Roster saved", tone: "success" },
          ])
        }
      >
        Save roster
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          setToasts((current) => [
            ...current,
            { id: "failed-" + current.length, title: "Roster sync failed", tone: "danger" },
          ])
        }
      >
        Simulate failure
      </Button>
      <ToastRegion
        toasts={toasts}
        onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))}
      />
    </Stack>
  );
}
export const ToastLiveRegions: Story = {
  render: () => <ToastAnnouncements />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Live regions exist before any toast so the first one is announced.
    const politeBefore = canvasElement.querySelector('[aria-live="polite"]');
    const assertiveBefore = canvasElement.querySelector('[aria-live="assertive"]');
    await expect(politeBefore).not.toBeNull();
    await expect(assertiveBefore).not.toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Save roster" }));
    await expect(canvasElement.querySelector('[aria-live="polite"]')).toBe(politeBefore);
    await expect(politeBefore).toHaveTextContent("Roster saved");
    await userEvent.click(canvas.getByRole("button", { name: "Simulate failure" }));
    await expect(assertiveBefore).toHaveTextContent("Roster sync failed");
    await expect(canvas.getByRole("group", { name: "Notifications" })).toBeVisible();
  },
};
