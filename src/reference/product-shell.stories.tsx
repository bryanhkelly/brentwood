import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  AccountAppearancePreview,
  AccountIdentityCard,
  AccountSettingsDirectory,
  AccountPageNavigation,
  Field,
  PageFrame,
  PageHeader,
  Panel,
  ProductAccountMenu,
  ProductNotificationLink,
  Select,
  SettingsList,
  ProductContextSwitcher,
  ProductIcon,
  ProductShell,
  SystemAnnouncementChannel,
  Stack,
  Typography,
} from "../index";
const meta = {
  title: "06 Page archetypes/Product shell",
  id: "07-reference-experiences-product-shell",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const workspaces = [
  { id: "north", label: "National workspace", detail: "Executive reporting" },
  { id: "center", label: "Community learning center", detail: "Site operations" },
];
const accounts = [
  { id: "staff", label: "Jordan Ellis", detail: "Site leader" },
  { id: "instructor", label: "Alex Morgan", detail: "Instructor" },
];
function ShellExample() {
  const [workspace, setWorkspace] = useState("north"),
    [account, setAccount] = useState("staff");
  const [notice, setNotice] = useState(false);
  return (
    <ProductShell
      groups={[
        { id: "empty", label: "Empty workspace group", items: [] },
        {
          id: "main",
          label: "Workspace",
          items: [
            {
              id: "overview",
              label: "Overview",
              href: "#overview",
              current: true,
              icon: <ProductIcon name="overview" />,
            },
            { id: "classes", label: "Classes", href: "#classes", icon: <ProductIcon name="class" /> },
            { id: "people", label: "People", href: "#people", icon: <ProductIcon name="people" /> },
            { id: "reports", label: "Reporting", href: "#reports", icon: <ProductIcon name="reporting" /> },
          ],
        },
      ]}
      context={
        <ProductContextSwitcher
          label="Switch workspace"
          options={workspaces}
          value={workspace}
          onChange={setWorkspace}
        />
      }
      account={
        <ProductContextSwitcher
          label="Switch account"
          kind="account"
          options={accounts}
          value={account}
          onChange={setAccount}
        />
      }
      actions={
        <Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => setNotice(!notice)}>
          <ProductIcon name="notifications" />
        </Button>
      }
    >
      <PageFrame aria-labelledby="shell-title">
        <PageHeader
          titleId="shell-title"
          title="Workspace overview"
          subtitle="A stable shell for the selected organization and account."
        />
        <Stack>
          <Typography as="p" variant="body">
            Workspace: {workspaces.find((w) => w.id === workspace)?.label}
          </Typography>
          <Typography as="p" variant="body">
            Account: {accounts.find((a) => a.id === account)?.label}
          </Typography>
          {notice && <p role="status">No new notifications.</p>}
          <Typography as="p" variant="caption" tone="muted">
            Fictional context switching. Actual authorization and account changes belong to the application.
          </Typography>
        </Stack>
      </PageFrame>
    </ProductShell>
  );
}
export const Interactive: Story = {
  render: () => <ShellExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Empty workspace group")).not.toBeInTheDocument();
    const workspace = canvas.getByRole("button", {
      name: /Switch workspace: National workspace\s*Executive reporting/,
    });
    await userEvent.click(workspace);
    const dialog = within(canvas.getByRole("dialog", { name: "Switch workspace" }));
    await expect(dialog.getByRole("button", { name: /National workspace/ })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(dialog.getByRole("button", { name: /Community learning center/ }));
    await expect(canvas.getByText("Workspace: Community learning center")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Switch workspace: Community learning center\s*Site operations/ }),
    ).toHaveFocus();
    const account = canvas.getByRole("button", { name: /Switch account: Jordan Ellis\s*Site leader/ });
    await userEvent.click(account);
    await userEvent.keyboard("{Escape}");
    await expect(account).toHaveFocus();
    await userEvent.click(account);
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Switch account" })).getByRole("button", { name: /Alex Morgan/ }),
    );
    await expect(canvas.getByText("Account: Alex Morgan")).toBeVisible();
    await expect(canvas.getByRole("button", { name: /Switch account: Alex Morgan\s*Instructor/ })).toHaveFocus();
  },
};
export const VisualReview: Story = { render: () => <ShellExample /> };

function SwitchRecovery() {
  const [value, setValue] = useState("north"),
    [requested, setRequested] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const state = requested
    ? { kind: "pending" as const }
    : failed
      ? { kind: "failed" as const, detail: "Workspace change failed. Your current workspace is unchanged." }
      : { kind: "idle" as const };
  return (
    <Stack className="p-4">
      <Typography as="h1" variant="page">
        Context change recovery
      </Typography>
      <ProductContextSwitcher
        label="Switch workspace"
        options={workspaces}
        value={value}
        state={state}
        onChange={(id) => {
          setFailed(false);
          setRequested(id);
        }}
      />
      <p>Current workspace: {workspaces.find((w) => w.id === value)?.label}</p>
      {requested && (
        <Stack>
          <Typography as="p" variant="caption">
            Example outcome controls
          </Typography>
          <Button
            variant="outline"
            onClick={() => {
              setRequested(null);
              setFailed(true);
            }}
          >
            Observe unsuccessful change
          </Button>
          <Button
            onClick={() => {
              setValue(requested);
              setRequested(null);
            }}
          >
            Observe confirmed change
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
export const Recovery: Story = {
  render: () => <SwitchRecovery />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const request = async () => {
      await userEvent.click(canvas.getByRole("button", { name: /Switch workspace: National workspace/ }));
      await userEvent.click(
        within(canvas.getByRole("dialog", { name: "Switch workspace" })).getByRole("button", {
          name: /Community learning center/,
        }),
      );
    };
    await request();
    await expect(canvas.getByRole("button", { name: /Switch workspace: National workspace/ })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(canvas.getByText("Current workspace: National workspace")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Observe unsuccessful change" }));
    await expect(canvas.getByText("Workspace change failed. Your current workspace is unchanged.")).toBeVisible();
    await expect(canvas.getByText("Current workspace: National workspace")).toBeVisible();
    await request();
    await userEvent.click(canvas.getByRole("button", { name: "Observe confirmed change" }));
    await expect(canvas.getByText("Current workspace: Community learning center")).toBeVisible();
  },
};

function RouteComposition() {
  const [current, setCurrent] = useState("home");
  const [last, setLast] = useState("None");
  const groups = [
    {
      id: "main",
      items: [
        {
          id: "home",
          label: "Home",
          href: "#home",
          current: current === "home",
          icon: <ProductIcon name="home" />,
        },
        {
          id: "classes",
          label: "Classes",
          href: "#classes",
          current: current === "classes",
          icon: <ProductIcon name="class" />,
        },
      ],
    },
  ];
  return (
    <ProductShell
      groups={groups}
      mobileDestinations={groups[0].items}
      onNavigate={(item, event) => {
        event.preventDefault();
        setLast(item.id);
        setCurrent(item.id);
      }}
    >
      <PageFrame aria-labelledby="route-title">
        <PageHeader titleId="route-title" title={current === "home" ? "Home" : "Classes"} />
        <p role="status">Requested route: {last}</p>
      </PageFrame>
    </ProductShell>
  );
}
export const ConsumerNavigation: Story = {
  render: () => <RouteComposition />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const mobile = canvas.queryByRole("button", { name: "Open navigation" });
    const mobileDestinations = canvas.queryByRole("navigation", { name: "Mobile primary destinations" });
    if (mobileDestinations) {
      const mobileClasses = within(mobileDestinations).getByRole("link", { name: "Classes" });
      const view = canvasElement.ownerDocument.defaultView!;
      canvasElement.ownerDocument.addEventListener("click", (event) => event.preventDefault(), { once: true });
      mobileClasses.dispatchEvent(
        new view.MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true, button: 0 }),
      );
      await expect(canvas.getByText("Requested route: None")).toBeVisible();
    }
    if (mobile) await userEvent.click(mobile);
    const classes = mobile
      ? within(canvas.getByRole("dialog", { name: "Product navigation" })).getByRole("link", { name: "Classes" })
      : canvas.getByRole("link", { name: "Classes" });
    await expect(classes).toHaveAttribute("href", "#classes");
    // Use a synthetic modified activation with default browser navigation prevented
    // outside the component; the router callback must not receive it.
    const view = canvasElement.ownerDocument.defaultView!;
    const prevent = (event: Event) => event.preventDefault();
    canvasElement.ownerDocument.addEventListener("click", prevent, { once: true });
    classes.dispatchEvent(new view.MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true, button: 0 }));
    await expect(canvas.getByText("Requested route: None")).toBeVisible();
    await userEvent.click(classes);
    await expect(canvas.getByRole("heading", { name: "Classes", level: 1 })).toBeVisible();
    await expect(canvas.getByText("Requested route: classes")).toBeVisible();
    if (mobile) await expect(canvas.queryByRole("dialog", { name: "Product navigation" })).not.toBeInTheDocument();
    else await expect(canvas.getByRole("link", { name: "Classes" })).toHaveAttribute("aria-current", "page");
  },
};

function ContextDirectory() {
  const [value, setValue] = useState("current");
  return (
    <Stack className="max-w-lg p-4">
      <Typography as="h1" variant="page">
        Available accounts and workspaces
      </Typography>
      <ProductContextSwitcher
        label="Switch account"
        kind="account"
        searchable
        value={value}
        currentLabel="Current account"
        onChange={setValue}
        options={[
          { id: "a", label: "Jordan Lee", detail: "Site leader", group: "Community learning" },
          { id: "b", label: "Alex Morgan", detail: "Teacher", group: "School accounts" },
          { id: "c", label: "Unavailable account", disabled: true, group: "School accounts" },
        ]}
      />
      <ProductContextSwitcher
        label="Switch workspace"
        value="retained"
        currentLabel="Retained workspace"
        options={[]}
        onChange={() => {}}
        recovery={
          <Button variant="outline" onClick={() => {}}>
            Request access
          </Button>
        }
      />
    </Stack>
  );
}
export const ContextDirectorySearch: Story = {
  render: () => <ContextDirectory />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /Switch account: Current account/ });
    await userEvent.click(trigger);
    const dialog = within(canvas.getByRole("dialog", { name: "Switch account" }));
    await expect(dialog.getByRole("button", { name: /Unavailable account/ })).toBeDisabled();
    const search = dialog.getByRole("searchbox", { name: "Search available contexts" });
    await userEvent.type(search, "School accounts");
    await expect(dialog.queryByRole("button", { name: /Jordan Lee/ })).not.toBeInTheDocument();
    await expect(dialog.getByRole("button", { name: /Alex Morgan/ })).toBeVisible();
    await userEvent.clear(search);
    await userEvent.type(search, "Unknown");
    await expect(dialog.getByText("No matching contexts.")).toBeVisible();
    await userEvent.clear(search);
    await userEvent.click(dialog.getByRole("button", { name: /Alex Morgan/ }));
    await expect(canvas.getByRole("button", { name: /Switch account: Alex Morgan/ })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: /Switch workspace: Retained workspace/ }));
    const empty = within(canvas.getByRole("dialog", { name: "Switch workspace" }));
    await expect(empty.getByText("No additional contexts available.")).toBeVisible();
    await expect(empty.getByRole("button", { name: "Request access" })).toBeVisible();
  },
};

function AccountSettingsExample() {
  const [motion, setMotion] = useState("system");
  const [lastAction, setLastAction] = useState("None");
  return (
    <ProductShell
      navigationMode="none"
      groups={[]}
      account={
        <ProductAccountMenu
          name="Alex Morgan"
          detail="Learner"
          email="alex@example.test"
          label="Account menu"
          items={[
            { id: "profile", label: "My profile", icon: <ProductIcon name="user" /> },
            { id: "settings", label: "Settings", icon: <ProductIcon name="settings" /> },
            { id: "signout", label: "Sign out", icon: <ProductIcon name="signOut" />, separatorBefore: true },
          ]}
          onSelect={setLastAction}
        />
      }
      actions={<ProductNotificationLink href="#notifications" label="Notification inbox" />}
    >
      <PageFrame>
        <PageHeader
          title="Accessibility"
          subtitle="Personalize your learning experience."
          breadcrumbs={<AccountPageNavigation workspaceHref="#workspace" overviewHref="#account" />}
        />
        <AccountIdentityCard name="Alex Morgan" detail="Learner" profileHref="#profile" profileLabel="View profile" />
        <AccountSettingsDirectory
          emptyMessage="No matching settings."
          groups={[
            {
              title: "Preferences",
              description: "Personalize your experience",
              items: [
                {
                  id: "appearance",
                  label: "Appearance",
                  description: "Choose a theme",
                  href: "#appearance",
                  icon: <ProductIcon name="appearance" />,
                },
              ],
            },
          ]}
        />
        <AccountAppearancePreview theme="dark" />
        <Panel title="Display & motion" description="Choose your preferred movement in the workspace.">
          <SettingsList>
            <Field label="Motion preference" description="Choose whether to reduce animations." layout="row">
              <Select value={motion} onChange={(event) => setMotion(event.target.value)}>
                <option value="system">Use device settings</option>
                <option value="reduced">Prefer reduced motion</option>
              </Select>
            </Field>
          </SettingsList>
        </Panel>
        <Typography as="p" variant="caption">
          Selected action: {lastAction}
        </Typography>
      </PageFrame>
    </ProductShell>
  );
}

export const AccountSettings: Story = {
  render: () => <AccountSettingsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "AM — Account menu for Alex Morgan" });
    await userEvent.click(trigger);
    const menu = within(canvas.getByRole("menu", { name: "Account menu" }));
    await expect(menu.getByRole("menuitem", { name: "My profile" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(canvas.getByText("Selected action: settings")).toBeVisible();
    await expect(trigger).toHaveFocus();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Motion preference" }), "reduced");
    await expect(canvas.getByRole("combobox", { name: "Motion preference" })).toHaveValue("reduced");
  },
};

function NotificationTrayExample() {
  const [status, setStatus] = useState<"read" | "unread" | "dismissed">("unread");
  return (
    <ProductShell
      groups={[]}
      actions={
        <ProductNotificationLink
          label="Notification inbox"
          href="#notification-center"
          preferencesHref="#preferences"
          unread={status === "unread" ? 1 : 0}
          feed={{
            items: [
              {
                id: "next",
                title: "Next class",
                body: "Class starts tomorrow.",
                occurredAt: "2026-12-07T17:00:00Z",
                status,
                category: "Schedule",
                context: "AI & Digital Skills",
              },
            ],
            onStatusChange: (_id, next) => setStatus(next),
            onReadAll: () => setStatus("read"),
          }}
        />
      }
    >
      <PageFrame>
        <PageHeader title="Workspace" />
      </PageFrame>
    </ProductShell>
  );
}

export const NotificationTray: Story = {
  render: () => <NotificationTrayExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Notification inbox, 1 unread" }));
    const tray = within(canvas.getByRole("dialog", { name: "Notifications" }));
    // The feed is an intentionally deferred module; allow its real import to finish on slower engines.
    await expect(await tray.findByText("Next class", undefined, { timeout: 10000 })).toBeVisible();
    await userEvent.click(tray.getByRole("button", { name: "Mark all as read" }));
    await expect(tray.getByText("0 unread updates")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Notification inbox" })).toHaveFocus();
  },
};

function SystemAnnouncementsExample() {
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [page, setPage] = useState("Home");
  const [acknowledged, setAcknowledged] = useState(false);
  const items = [
    {
      id: "info",
      tone: "info" as const,
      title: "Scheduled maintenance",
      description: "Saturday, 10 PM to midnight.",
      dismissible: true,
    },
    {
      id: "attention",
      tone: "attention" as const,
      title: "Action required",
      description: "Review your registration.",
      dismissible: true,
    },
    {
      id: "danger",
      tone: "danger" as const,
      title: "Service disruption",
      description: "Classroom Connect is unavailable.",
      acknowledgmentRequired: true,
      acknowledged,
    },
    {
      id: "success",
      tone: "success" as const,
      title: "Service restored",
      description: "The previous interruption has ended.",
      dismissible: true,
    },
    {
      id: "neutral",
      tone: "neutral" as const,
      title: "Demo context",
      description: "You are viewing fictional data.",
      dismissible: true,
    },
  ].filter((item) => !dismissed.includes(item.id));
  return (
    <ProductShell
      groups={[]}
      systemAnnouncements={{
        items,
        onDismiss: (id) => setDismissed((previous) => [...previous, id]),
        onAcknowledge: () => setAcknowledged(true),
      }}
      actions={<Button onClick={() => setPage("Classes")}>Open classes</Button>}
    >
      <PageFrame>
        <PageHeader title={page} />
      </PageFrame>
    </ProductShell>
  );
}
export const SystemAnnouncements: Story = {
  render: () => <SystemAnnouncementsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = within(canvas.getByRole("region", { name: "System announcements" }));
    await expect(region.getByText("Service disruption")).toBeVisible();
    await expect(region.queryByRole("button", { name: "Dismiss Service disruption" })).not.toBeInTheDocument();
    await userEvent.click(region.getByRole("button", { name: "Acknowledge Service disruption" }));
    await expect(region.getByText("Acknowledged")).toBeVisible();
    await expect(region.getByText("Service disruption")).toBeVisible();
    await userEvent.click(region.getByRole("button", { name: "Show 4 more announcements" }));
    await expect(region.getByText("Scheduled maintenance")).toBeVisible();
    await expect(region.getByText("Action required")).toBeVisible();
    await expect(region.getByText("Service restored")).toBeVisible();
    await expect(region.getByText("Demo context")).toBeVisible();
    await userEvent.click(region.getByRole("button", { name: "Dismiss Scheduled maintenance" }));
    await expect(region.queryByText("Scheduled maintenance")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Open classes" }));
    await expect(canvas.getByRole("heading", { name: "Classes" })).toBeVisible();
    await expect(region.getByText("Service disruption")).toBeVisible();
  },
};

export const AnnouncementTreatments: Story = {
  render: () => (
    <Stack>
      <SystemAnnouncementChannel
        label="Scheduled maintenance announcement"
        items={[{ id: "1", tone: "info", title: "Scheduled maintenance" }]}
      />
      <SystemAnnouncementChannel
        label="Policy update announcement"
        items={[{ id: "2", tone: "attention", title: "Policy update" }]}
      />
      <SystemAnnouncementChannel
        label="Service disruption announcement"
        items={[{ id: "3", tone: "danger", title: "Service disruption" }]}
      />
      <SystemAnnouncementChannel
        label="Service restored announcement"
        items={[{ id: "4", tone: "success", title: "Service restored" }]}
      />
      <SystemAnnouncementChannel
        label="Reference environment announcement"
        items={[{ id: "5", tone: "neutral", title: "Reference environment" }]}
      />
    </Stack>
  ),
};
