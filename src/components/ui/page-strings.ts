import { registerLayerStrings } from "./string-registry";
import type { PatternStrings } from "./pattern-strings";

export const defaultPageStrings: Pick<PatternStrings, "accountSessions"> = {
  accountSessions: {
    title: "Devices and sessions",
    description: "Places where your account is signed in. Sign out of any you do not recognize.",
    current: "This device",
    managedDevice: "Managed device",
    sharedDevice: "Shared device",
    methodNames: {
      password: "password",
      oidc: "organization sign-in",
      email_otp: "email code",
      recovery: "account recovery",
    },
    method: (method) => "Signed in with " + method,
    signedIn: (time) => "Signed in " + time,
    lastActive: (time) => "Last active " + time,
    expires: (time) => "Expires " + time,
    signOut: "Sign out",
    signOutSession: (label) => "Sign out " + label,
    signingOut: "Signing out...",
    signOutConfirmTitle: "Sign out this session?",
    signOutConfirmDescription: "That device will need to sign in again.",
    signOutOthers: "Sign out of all other sessions",
    signOutOthersConfirmTitle: "Sign out of all other sessions?",
    signOutOthersConfirmDescription: "Every other device will need to sign in again. You stay signed in here.",
    signedOutOthers: (count) =>
      count === 0
        ? "No other sessions were signed in."
        : "Signed out of " + count + (count === 1 ? " session." : " sessions."),
    onlyCurrent: "You are only signed in on this device.",
    loadMore: "Show more sessions",
    loading: "Loading sessions",
    sessionLabel: (method, time) => method + " session signed in " + time,
    endedTitle: "You have been signed out",
    ended: {
      ended: "Your session has ended. Sign in again to continue.",
      expired: "Your session expired. Sign in again to continue.",
      revoked: "This session was signed out from another device. Sign in again to continue.",
      idle: "You were signed out after a period of inactivity on this device. Sign in again to continue.",
    },
    signInAgain: "Sign in again",
    idleTitle: "Are you still there?",
    idleDescription: (time) => "For security, this device will sign you out in " + time + ".",
    staySignedIn: "Stay signed in",
    signOutNow: "Sign out now",
    reauthenticateTitle: "Confirm it is you",
    reauthenticateDescription: "Sign in again to continue with this change.",
    continue: "Continue",
  },
};

export function registerPageStrings() {
  registerLayerStrings(defaultPageStrings);
}

registerPageStrings();
