import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  AccountSessionList,
  Button,
  IdleTimeoutDialog,
  Notice,
  ReauthenticationDialog,
  SessionEndedNotice,
  Stack,
  type AccountSession,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/Account sessions",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// Fictional sessions in the account session inventory shape.
const fictionalSessions: AccountSession[] = [
  {
    id: "7f6c1c1e-2d1b-4c5e-9a3e-0b1e2f3a4b5c",
    authenticationMethod: "email_otp",
    authenticatedAt: "2026-12-16T15:04:00Z",
    lastRecordedActivityAt: "2026-12-17T09:12:00Z",
    expiresAt: "2026-12-17T23:04:00Z",
    current: false,
    managedDevice: false,
    sharedDevice: false,
  },
  {
    id: "0a9e8d7c-6b5a-4f3e-8d2c-1b0a9f8e7d6c",
    authenticationMethod: "password",
    authenticatedAt: "2026-12-17T08:30:00Z",
    lastRecordedActivityAt: "2026-12-17T09:40:00Z",
    expiresAt: "2026-12-17T16:30:00Z",
    current: true,
    managedDevice: false,
    sharedDevice: false,
  },
  {
    id: "3c2b1a0f-9e8d-4c7b-a6f5-4e3d2c1b0a9f",
    authenticationMethod: "oidc",
    authenticatedAt: "2026-12-17T07:55:00Z",
    lastRecordedActivityAt: "2026-12-17T08:20:00Z",
    expiresAt: "2026-12-17T15:55:00Z",
    current: false,
    managedDevice: true,
    sharedDevice: true,
  },
];

function SessionsExample({ initial = fictionalSessions }: { initial?: AccountSession[] }) {
  const [sessions, setSessions] = useState(initial);
  const [revokingId, setRevokingId] = useState<string>();
  const [revokingOthers, setRevokingOthers] = useState(false);
  const [outcome, setOutcome] = useState<string>();
  return (
    <AccountSessionList
      sessions={sessions}
      revokingId={revokingId}
      revokingOthers={revokingOthers}
      outcome={outcome && <Notice tone="success">{outcome}</Notice>}
      onRevoke={(id) => {
        setRevokingId(id);
        setOutcome(undefined);
        window.setTimeout(() => {
          setSessions((current) => current.filter((session) => session.id !== id));
          setRevokingId(undefined);
          setOutcome("Signed out of 1 session.");
        }, 300);
      }}
      onRevokeOthers={() => {
        setRevokingOthers(true);
        setOutcome(undefined);
        window.setTimeout(() => {
          const count = sessions.filter((session) => !session.current).length;
          setSessions((current) => current.filter((session) => session.current));
          setRevokingOthers(false);
          setOutcome("Signed out of " + count + (count === 1 ? " session." : " sessions."));
        }, 300);
      }}
    />
  );
}

export const Interactive: Story = {
  render: () => <SessionsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rows = await canvas.findAllByRole("listitem");
    await expect(within(rows[0]!).getByText("This device")).toBeVisible();
    await expect(within(rows[0]!).queryByRole("button")).toBeNull();
    await userEvent.click(canvas.getAllByRole("button", { name: /^Sign out .* session signed in/ })[0]!);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(within(await body.findByRole("dialog")).getByRole("button", { name: "Sign out" }));
    await expect(await canvas.findByText("Signed out of 1 session.", {}, { timeout: 5000 })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Sign out of all other sessions" }));
    await userEvent.click(
      within(await body.findByRole("dialog")).getByRole("button", { name: "Sign out of all other sessions" }),
    );
    await expect(await canvas.findByText("Signed out of 1 session.", {}, { timeout: 5000 })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
  },
};

export const OnlyThisDevice: Story = {
  render: () => <SessionsExample initial={fictionalSessions.filter((session) => session.current)} />,
};

export const Loading: Story = {
  render: () => <AccountSessionList sessions={[]} state={{ kind: "loading" }} onRevoke={() => undefined} />,
};

export const Failed: Story = {
  render: () => (
    <AccountSessionList
      sessions={[]}
      state={{ kind: "failed", detail: "Sessions could not be loaded. Try again." }}
      onRevoke={() => undefined}
    />
  ),
};

export const SessionEnded: Story = {
  render: () => (
    <Stack>
      <SessionEndedNotice />
      <SessionEndedNotice reason="revoked" />
      <SessionEndedNotice reason="idle" action={<Button variant="outline">Sign in again</Button>} />
    </Stack>
  ),
};

function IdleExample() {
  const [open, setOpen] = useState(true);
  const [signedOut, setSignedOut] = useState(false);
  return (
    <Stack>
      {signedOut ? <SessionEndedNotice reason="idle" /> : <Button onClick={() => setOpen(true)}>Show warning</Button>}
      <IdleTimeoutDialog
        open={open}
        remainingSeconds={65}
        onStaySignedIn={() => setOpen(false)}
        onSignOut={() => {
          setOpen(false);
          setSignedOut(true);
        }}
      />
    </Stack>
  );
}

export const IdleWarning: Story = {
  render: () => <IdleExample />,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByText(/sign you out in 1:05/)).toBeVisible();
    await userEvent.click(body.getByRole("button", { name: "Stay signed in" }));
    await expect(within(canvasElement).getByRole("button", { name: "Show warning" })).toBeVisible();
  },
};

export const Reauthentication: Story = {
  render: () => (
    <ReauthenticationDialog open onContinue={() => undefined} onClose={() => undefined}>
      <Notice>The host supplies its own sign-in fields here.</Notice>
    </ReauthenticationDialog>
  ),
};
