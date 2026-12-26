import { useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Modal } from "../ui/modal";
import { useBrentwood } from "../ui/full-context";
import { registerPageStrings } from "../ui/page-strings";
registerPageStrings();
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { Notice } from "./notice";
import { RecordList, RecordRow } from "./record-list";
import { StatusBadge } from "./workspace-panel";

/** One signed-in session, matching the account session inventory returned by the host. */
export interface AccountSession {
  id: string;
  /** Canonical method code, such as `password`, `oidc`, `email_otp` or `recovery`. */
  authenticationMethod: string;
  /** ISO 8601 timestamps. */
  authenticatedAt: string;
  lastRecordedActivityAt: string;
  expiresAt: string;
  /** The session making this request. */
  current: boolean;
  /** Signed in on a device registered to a site. */
  managedDevice: boolean;
  sharedDevice: boolean;
}

/** View state of the inventory read. The host owns fetching and supplies the outcome. */
export type AccountSessionListState = { kind: "loading" } | { kind: "ready" } | { kind: "failed"; detail: string };

export type AccountSessionListProps = {
  sessions: readonly AccountSession[];
  state?: AccountSessionListState;
  /** Session being signed out; its row shows progress and other commands wait. */
  revokingId?: string;
  /** Called after the person confirms. Never called for the current session. */
  onRevoke: (sessionId: string) => void;
  /** Omit to hide the command, for example when the host has not activated it. */
  onRevokeOthers?: () => void;
  revokingOthers?: boolean;
  /** Confirmed outcome of the last command, such as a count or failure, shown above the list. */
  outcome?: ReactNode;
  /** More sessions exist beyond this page. */
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  headingLevel?: "h2" | "h3";
};

/** Format a session timestamp in the person's locale and time zone. */
function useSessionTime() {
  const { locale, timeZone } = useBrentwood();
  let format: Intl.DateTimeFormat;
  try {
    format = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone });
  } catch {
    format = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
  }
  return (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : format.format(date);
  };
}

/**
 * Where the account is signed in, with sign-out of any other session and of all other sessions.
 * Presentation only: the host lists sessions, performs revocation and reports outcomes.
 * The current session is listed first and is never offered for remote sign-out; the host's
 * own sign-out command ends it.
 */
export function AccountSessionList({
  sessions,
  state = { kind: "ready" },
  revokingId,
  onRevoke,
  onRevokeOthers,
  revokingOthers = false,
  outcome,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  headingLevel = "h2",
}: AccountSessionListProps) {
  const { strings } = useBrentwood();
  const text = strings.accountSessions;
  const time = useSessionTime();
  const [confirming, setConfirming] = useState<{ kind: "one"; id: string } | { kind: "others" }>();
  const busy = revokingId !== undefined || revokingOthers;
  const ordered = [...sessions].sort((a, b) => Number(b.current) - Number(a.current));
  const others = sessions.some((session) => !session.current);
  const methodName = (code: string) => text.methodNames[code] ?? code;

  const Heading = headingLevel;
  return (
    <section aria-label={text.title} className="min-w-0">
      <Stack>
        <Inline justify="between">
          <Stack gap="compact">
            <Typography as={Heading} variant="subheading">
              {text.title}
            </Typography>
            <Typography as="p" tone="muted" variant="caption">
              {text.description}
            </Typography>
          </Stack>
          {onRevokeOthers && state.kind === "ready" && others && (
            <Button
              variant="outline"
              disabled={busy}
              aria-busy={revokingOthers || undefined}
              onClick={() => setConfirming({ kind: "others" })}
            >
              {revokingOthers ? text.signingOut : text.signOutOthers}
            </Button>
          )}
        </Inline>
        {outcome}
        {state.kind === "failed" ? (
          <Notice tone="danger">{state.detail}</Notice>
        ) : state.kind === "loading" ? (
          <Typography as="p" role="status" tone="muted">
            {text.loading}
          </Typography>
        ) : (
          <RecordList label={text.title} presentation="plain" empty={text.onlyCurrent}>
            {ordered.map((session) => {
              const method = methodName(session.authenticationMethod);
              const signedIn = time(session.authenticatedAt);
              const label = text.sessionLabel(method, signedIn);
              const revoking = revokingId === session.id;
              return (
                <RecordRow
                  key={session.id}
                  title={text.method(method)}
                  context={text.signedIn(signedIn)}
                  detail={
                    <>
                      {text.lastActive(time(session.lastRecordedActivityAt))}
                      {" · "}
                      {text.expires(time(session.expiresAt))}
                    </>
                  }
                  status={
                    <Inline gap="compact">
                      {session.current && <StatusBadge tone="info">{text.current}</StatusBadge>}
                      {session.managedDevice && <StatusBadge>{text.managedDevice}</StatusBadge>}
                      {session.sharedDevice && <StatusBadge>{text.sharedDevice}</StatusBadge>}
                    </Inline>
                  }
                  actions={
                    session.current ? undefined : (
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={revoking ? undefined : text.signOutSession(label)}
                        aria-busy={revoking || undefined}
                        disabled={busy}
                        onClick={() => setConfirming({ kind: "one", id: session.id })}
                      >
                        {revoking ? text.signingOut : text.signOut}
                      </Button>
                    )
                  }
                />
              );
            })}
          </RecordList>
        )}
        {state.kind === "ready" && hasMore && onLoadMore && (
          <Inline>
            <Button variant="ghost" disabled={loadingMore} aria-busy={loadingMore || undefined} onClick={onLoadMore}>
              {loadingMore ? text.loading : text.loadMore}
            </Button>
          </Inline>
        )}
      </Stack>
      <ActionDialog
        open={confirming !== undefined}
        destructive
        title={confirming?.kind === "others" ? text.signOutOthersConfirmTitle : text.signOutConfirmTitle}
        description={
          confirming?.kind === "others" ? text.signOutOthersConfirmDescription : text.signOutConfirmDescription
        }
        confirmLabel={confirming?.kind === "others" ? text.signOutOthers : text.signOut}
        onClose={() => setConfirming(undefined)}
        onConfirm={() => {
          const target = confirming;
          setConfirming(undefined);
          if (target?.kind === "others") onRevokeOthers?.();
          else if (target) onRevoke(target.id);
        }}
      />
    </section>
  );
}

export type SessionEndReason = "ended" | "expired" | "revoked" | "idle";

/**
 * Shown where the person signs in again after the host ended their session.
 * Use `ended` when the host cannot tell why.
 */
export function SessionEndedNotice({
  reason = "ended",
  action,
}: {
  reason?: SessionEndReason;
  /** Optional sign-in command when the notice is not already on the sign-in page. */
  action?: ReactNode;
}) {
  const { strings } = useBrentwood();
  const text = strings.accountSessions;
  return (
    <Notice tone="attention" announcement="polite">
      <Stack gap="compact">
        <Typography as="p" weight="strong">
          {text.endedTitle}
        </Typography>
        <Typography as="p">{text.ended[reason]}</Typography>
        {action}
      </Stack>
    </Notice>
  );
}

/** Whole minutes and seconds, such as 1:05. */
function countdown(seconds: number) {
  const whole = Math.max(0, Math.ceil(seconds));
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

/**
 * Warns before a managed-device idle limit signs the person out. The host owns the clock and
 * the policy: it opens the dialog, updates `remainingSeconds` and records activity on
 * `onStaySignedIn`. Escape keeps the person signed in.
 */
export function IdleTimeoutDialog({
  open,
  remainingSeconds,
  pending = false,
  onStaySignedIn,
  onSignOut,
}: {
  open: boolean;
  remainingSeconds: number;
  pending?: boolean;
  onStaySignedIn: () => void;
  onSignOut: () => void;
}) {
  const { strings } = useBrentwood();
  const text = strings.accountSessions;
  return (
    <Modal
      open={open}
      title={text.idleTitle}
      description={text.idleDescription(countdown(remainingSeconds))}
      busy={pending}
      dismissOnBackdrop={false}
      dismissible={!pending}
      onClose={onStaySignedIn}
      footer={
        <ActionFooter layout="dialog">
          <Button variant="outline" disabled={pending} onClick={onSignOut}>
            {text.signOutNow}
          </Button>
          <Button disabled={pending} aria-busy={pending || undefined} onClick={onStaySignedIn}>
            {text.staySignedIn}
          </Button>
        </ActionFooter>
      }
    />
  );
}

/**
 * Asks the person to prove it is them before a sensitive change, such as signing out other
 * sessions. The host supplies its own credential fields as children and performs verification.
 */
export function ReauthenticationDialog({
  open,
  pending = false,
  confirmDisabled = false,
  onContinue,
  onClose,
  children,
}: {
  open: boolean;
  pending?: boolean;
  confirmDisabled?: boolean;
  onContinue: () => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  const { strings } = useBrentwood();
  const text = strings.accountSessions;
  return (
    <ActionDialog
      open={open}
      title={text.reauthenticateTitle}
      description={text.reauthenticateDescription}
      confirmLabel={text.continue}
      pending={pending}
      confirmDisabled={confirmDisabled}
      onConfirm={onContinue}
      onClose={onClose}
    >
      {children}
    </ActionDialog>
  );
}
